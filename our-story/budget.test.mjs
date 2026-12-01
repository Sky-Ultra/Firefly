import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { StoryBudget } from "./budget.mjs";

const midnight = Date.parse("2026-12-02T00:00:00Z");
const now = midnight - 1001;
const visit = { admin: false, path: "/session", method: "GET", now };
const admin = { admin: true, path: "/session", method: "GET", now };
const login = { admin: false, path: "/login", method: "POST", now };
function setup(t) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const ops = { reads: 0, writes: 0, total: 0 };
	const sql = {
		exec(query, ...args) {
			ops.total++;
			const result = db.prepare(query).all(...args);
			if (/^SELECT/i.test(query)) ops.reads++;
			if (/^(UPDATE|INSERT)/i.test(query))
				ops.writes += db.prepare("SELECT changes() AS n").get().n;
			return result;
		},
	};
	return { sql, budget: new StoryBudget(sql), ops, db };
}
const matches = (e, bucket) =>
	e.status === 429 &&
	e.quota === true &&
	e.retryAfter === 2 &&
	e.bucket === bucket;
test("anonymous session reads cannot consume login or admin pools; read batching has a bounded write cost", (t) => {
	const { budget, ops } = setup(t);
	for (let i = 0; i < 38000; i++) budget.admit(visit);
	assert.equal(ops.writes, 1901); // one UTC reset + 1,900 leases of 20
	const queries = ops.total;
	for (let i = 0; i < 30; i++)
		assert.throws(
			() => budget.admit(visit),
			(e) => matches(e, "visitorRequests"),
		);
	assert.equal(ops.total, queries); // over-quota anonymous reads do not keep hitting SQLite
	for (let i = 0; i < 100; i++)
		budget.admit({ ...login, path: i % 2 ? "/login" : "/initialize" });
	assert.throws(
		() => budget.admit(login),
		(e) => matches(e, "authRequests"),
	);
	for (let i = 0; i < 1900; i++) budget.admit(admin);
	assert.throws(
		() => budget.admit(admin),
		(e) => matches(e, "adminRequests"),
	);
	const s = budget.snapshot(now);
	assert.equal(s.dayUTC, "2026-12-01");
	assert.equal(s.resetAt, "2026-12-02T00:00:00.000Z");
	for (const b of Object.values(s.buckets))
		assert.equal(b.used, b.usedUpperBound);
	assert.equal(s.buckets.visitorRequests.used, 38000);
	assert.equal(s.buckets.adminRequests.used, 1900);
	assert.equal(s.buckets.authRequests.used, 100);
	assert.equal(s.buckets.visitorMutations.used, 0);
});
test("caps count accepted mutation batches and rejected writes leave read slots intact", (t) => {
	const { budget } = setup(t);
	for (const [request, name, cap, total] of [
		[visit, "visitor", 2100, 38000],
		[admin, "admin", 400, 1900],
	]) {
		const mutate = { ...request, path: "/hearts", method: "POST" };
		for (let i = 0; i < cap; i++) budget.admit(mutate);
		assert.throws(
			() => budget.admit(mutate),
			(e) => matches(e, `${name}Mutations`),
		);
		assert.equal(budget.snapshot(now).buckets[`${name}Requests`].used, cap);
		for (let i = cap; i < total; i++) budget.admit(request);
		assert.throws(
			() => budget.admit(request),
			(e) => matches(e, `${name}Requests`),
		);
	}
});
test("snapshot distinguishes spent slots from abandoned lease capacity after restart", (t) => {
	const { budget, sql } = setup(t);
	for (let i = 0; i < 22; i++) budget.admit(visit);
	const live = budget.snapshot(now).buckets.visitorRequests;
	assert.deepEqual(live, {
		limit: 38000,
		batch: 20,
		reserved: 40,
		used: 22,
		usedUpperBound: 22,
		usedExact: true,
		available: 37978,
	});
	const next = new StoryBudget(sql);
	const after = next.snapshot(now).buckets.visitorRequests;
	assert.deepEqual(after, {
		limit: 38000,
		batch: 20,
		reserved: 40,
		used: 20,
		usedUpperBound: 40,
		usedExact: false,
		available: 37960,
	});
	for (let i = 0; i < 37960; i++) next.admit(visit);
	assert.throws(
		() => next.admit(visit),
		(e) => matches(e, "visitorRequests"),
	);
});
test("two independent instances can only spend their own leases", (t) => {
	const { budget, sql } = setup(t);
	const other = new StoryBudget(sql);
	for (let i = 0; i < 38000; i++) (i % 2 ? budget : other).admit(visit);
	for (const b of [budget, other])
		assert.throws(
			() => b.admit(visit),
			(e) => matches(e, "visitorRequests"),
		);
	assert.equal(budget.snapshot(now).buckets.visitorRequests.reserved, 38000);
});
test("UTC day boundaries abandon old local slots and cannot roll storage backward", (t) => {
	const { budget, sql, db } = setup(t);
	budget.admit(login);
	budget.admit({ ...visit, method: "POST", path: "/hearts" });
	assert.equal(
		budget.snapshot(midnight - 1).buckets.visitorMutations.reserved,
		7,
	);
	const fresh = budget.snapshot(midnight);
	for (const b of Object.values(fresh.buckets)) assert.equal(b.reserved, 0);
	budget.admit({ ...visit, now: midnight });
	assert.equal(budget.snapshot(midnight).buckets.visitorRequests.used, 1);
	assert.equal(
		db.prepare("SELECT COUNT(*) AS n FROM story_api_budget").get().n,
		1,
	);
	for (const b of [budget, new StoryBudget(sql)])
		assert.throws(
			() => b.admit(visit),
			(e) => e.status === 429 && e.bucket === "clock",
		);
});
test("auth reservations are scoped to exact anonymous login and initialization submissions", (t) => {
	const { budget } = setup(t);
	for (const [path, method] of [
		["/initialize", "GET"],
		["/login", "GET"],
		["/login/", "POST"],
		["/session", "POST"],
	])
		budget.admit({ ...visit, path, method });
	budget.admit({ ...admin, path: "/login", method: "POST" });
	const b = budget.snapshot(now).buckets;
	assert.equal(b.authRequests.used, 0);
	assert.equal(b.visitorMutations.used, 2);
	assert.equal(b.visitorRequests.used, 4);
	assert.equal(b.adminRequests.used, 1);
	assert.equal(b.adminMutations.used, 1);
});
