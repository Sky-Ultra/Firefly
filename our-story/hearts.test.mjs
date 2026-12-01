import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { heartRoute, initHearts } from "./hearts.mjs";

function fixture(t) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = {
		exec(query, ...args) {
			const rows = db.prepare(query).all(...args);
			return { one: () => rows[0], toArray: () => rows };
		},
	};
	const storage = {
		transactionSync(run) {
			db.exec("BEGIN");
			try {
				const result = run();
				db.exec("COMMIT");
				return result;
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		},
	};
	async function request(
		count,
		clientKey = "first",
		id = randomUUID(),
		admin = false,
		role = "shared",
	) {
		const res = await heartRoute({
			path: "/heart",
			method: count ? "POST" : "GET",
			sql,
			storage,
			clientKey,
			admin,
			input: async () => ({ id, count, role, at: Date.now() }),
		});
		return res.json();
	}
	async function history(query = "", admin = false) {
		const res = await heartRoute({
			path: "/heart/history",
			method: "GET",
			admin,
			sql,
			request: new Request(
				"https://example.test/api/story/heart/history?" + query,
			),
		});
		return res.json();
	}
	return { sql, request, history };
}

test("heart batches survive retries and reopening without resetting the shared count", async (t) => {
	const { sql, request } = fixture(t);
	initHearts(sql);
	assert.equal((await request()).total, 500);
	const id = randomUUID();
	assert.equal((await request(20, "first", id)).total, 520);
	assert.equal((await request(20, "first", id)).total, 520);
	await assert.rejects(request(20, "second", id), (e) => e.status === 409);
	for (let i = 0; i < 3; i++) await request(20);
	const capped = await request(20);
	assert.equal(capped.accepted, 19);
	assert.equal(capped.reachedLimit, true);
	await assert.rejects(request(1), (e) => e.status === 429);
	await request(3, "second");
	await request(1, "admin", randomUUID(), true);
	initHearts(sql);
	assert.deepEqual(await request(), {
		total: 603,
		today: 103,
		people: 3,
		ownerTaps: 1,
		activeDays: 1,
		best: 103,
		participants: 3,
		streak: 1,
		boy: 5201314,
		girl: 5201314,
	});
});

test("owner-only role counters share neither the seed, guest quota nor batch identity", async (t) => {
	const { sql, request, history } = fixture(t);
	initHearts(sql);
	const id = randomUUID();
	await assert.rejects(
		request(2, "visitor", id, false, "boy"),
		(e) => e.status === 401,
	);
	await assert.rejects(history("role=boy"), (e) => e.status === 401);
	const send = (role, uuid = randomUUID()) =>
		request(2, "owner-ip", uuid, true, role);
	await send("boy", id);
	await send("boy", id);
	await assert.rejects(send("girl", id), (e) => e.status === 409);
	let data = await send("girl");
	assert.equal(data.total, 500);
	assert.equal(data.boy, 5201316);
	assert.equal(data.girl, 5201316);
	assert.equal(data.ownerTaps, 4);
	assert.equal(data.members.boy.activeDays, 1);
	assert.equal(data.members.boy.today, 2);
	assert.equal((await history()).days.length, 0);
	assert.equal((await history("role=girl", true)).days[0].amount, 2);
	initHearts(sql);
	data = await request(1);
	assert.equal(data.total, 501);
	assert.equal(data.boy, 5201316);
	assert.equal(data.girl, 5201316);
	assert.equal(data.members, undefined);
	assert.equal((await history()).days[0].amount, 1);
});

test("v2 migration preserves only evidenced days and streaks survive yesterday but break across gaps", async (t) => {
	const { sql, request, history } = fixture(t);
	const ms = 86400000;
	const instant = Date.UTC(2026, 11, 1, 15, 59);
	const day = Math.floor((instant + 8 * 3600000) / ms);
	t.mock.method(Date, "now", () => instant);
	sql.exec(
		"CREATE TABLE story_heart_stats (day INTEGER PRIMARY KEY,today INTEGER NOT NULL,people INTEGER NOT NULL)",
	);
	sql.exec(
		"CREATE TABLE story_heart_days (day INTEGER NOT NULL,visitor TEXT NOT NULL,amount INTEGER NOT NULL,PRIMARY KEY(day,visitor))",
	);
	sql.exec(
		"CREATE TABLE story_heart_totals (id INTEGER PRIMARY KEY,total INTEGER NOT NULL,owner_taps INTEGER NOT NULL)",
	);
	sql.exec("INSERT INTO story_heart_totals VALUES(1,888,14)");
	for (let offset = 40; offset > 4; offset--)
		sql.exec("INSERT INTO story_heart_stats VALUES(?,2,1)", day - offset);
	sql.exec("INSERT INTO story_heart_stats VALUES(?,9,5)", day - 2);
	sql.exec("INSERT INTO story_heart_days VALUES(?,'legacy',3)", day - 1);
	initHearts(sql);
	sql.exec("DELETE FROM story_heart_days");
	initHearts(sql);
	const data = await request();
	assert.equal(data.total, 888);
	assert.equal(data.ownerTaps, 14);
	assert.equal(data.today, 0);
	assert.equal(data.boy, 5201314);
	assert.equal(data.activeDays, 38);
	assert.equal(data.best, 9);
	assert.equal(data.participants, 42);
	assert.equal(data.streak, 2);
	const page = await history();
	assert.equal(page.days.length, 30);
	assert.deepEqual(page.days[0], { day: day - 1, amount: 3, people: 1 });
	const older = await history("before=" + page.next);
	assert.equal(older.days.length, 8);
	assert.ok(older.days.every((x) => x.day < page.next));
	assert.equal(older.next, null);
	assert.equal((await request(1)).streak, 3);
	Date.now.mock.mockImplementation(() => instant + 60000);
	assert.equal((await request()).today, 0);
	assert.equal((await request()).streak, 3);
	Date.now.mock.mockImplementation(() => instant + 2 * ms);
	assert.equal((await request()).streak, 0);
	assert.equal((await request(1)).streak, 1);
});
