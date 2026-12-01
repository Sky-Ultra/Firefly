import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { heartRoute, initHearts } from "./hearts.mjs";

test("heart batches survive retries and reopening without resetting the shared count", async (t) => {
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
	) {
		const res = await heartRoute({
			path: "/heart",
			method: count ? "POST" : "GET",
			sql,
			storage,
			clientKey,
			admin,
			input: async () => ({ id, count, at: Date.now() }),
		});
		return res.json();
	}
	initHearts(sql);
	assert.equal((await request()).total, 500);
	const id = randomUUID();
	assert.equal((await request(20, "first", id)).total, 520);
	assert.equal((await request(20, "first", id)).total, 520);
	await assert.rejects(request(20, "second", id), (e) => e.status === 409);
	for (let i = 0; i < 3; i++) await request(20);
	assert.equal((await request(20)).accepted, 19);
	await assert.rejects(request(1), (e) => e.status === 429);
	await request(3, "second");
	await request(1, "admin", randomUUID(), true);
	initHearts(sql);
	assert.deepEqual(await request(), {
		total: 603,
		today: 103,
		people: 3,
		ownerTaps: 1,
	});
});
