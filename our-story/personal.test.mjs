import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { handlePersonal, initPersonal } from "./personal.mjs";
import { json, readJson } from "./security.mjs";

function setup(t) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = { exec: (query, ...args) => db.prepare(query).all(...args) };
	const storage = {
		transactionSync(fn) {
			db.exec("BEGIN");
			try {
				const result = fn();
				db.exec("COMMIT");
				return result;
			} catch (error) {
				db.exec("ROLLBACK");
				throw error;
			}
		},
	};
	db.exec(
		"CREATE TABLE story_heart_totals(id INTEGER PRIMARY KEY, total INTEGER, owner_taps INTEGER); INSERT INTO story_heart_totals VALUES(1,507,7)",
	);
	storage.transactionSync(() => initPersonal(sql));
	initPersonal(sql);
	async function call(url, b, admin = true) {
		const path = url.split("?")[0];
		const method = b ? "POST" : "GET";
		const request = new Request(`https://example.test${url}`, {
			method,
			headers: { "Content-Type": "application/json" },
			body: b
				? JSON.stringify({ token: crypto.randomUUID(), ...b })
				: undefined,
		});
		const response = await handlePersonal({
			path,
			method,
			request,
			sql,
			storage,
			admin,
			json,
			input: (limit) => readJson(request, limit),
		});
		return response?.json() ?? null;
	}
	return { db, sql, call };
}
const listed = {
	title: "两杯茶",
	description: "周六",
	mode: "confirm",
	seller: "partner",
	price: 5,
	visible: 1,
	listingDays: 1,
	validDays: 1,
};
const code = (status) => (error) => error.status === status;
test("catalog exposes only explicitly public, available listings", async (t) => {
	const { call, db } = setup(t);
	assert.deepEqual(await call("/shop", null, false), {
		catalog: { items: [], more: false, page: 1 },
	});
	await call("/shop/publish", listed);
	await call("/shop/publish", { ...listed, title: "私藏", visible: 0 });
	const publicView = await call("/shop", null, false);
	assert.deepEqual(
		publicView.catalog.items.map((x) => x.title),
		["两杯茶"],
	);
	assert.equal(publicView.catalog.items[0].seller, undefined);
	for (const p of ["/affinity", "/cycles", "/cycles?role=partner"])
		await assert.rejects(call(p, null, false), code(401));
	for (const p of [
		"/affinity/answer",
		"/cycles/log",
		"/shop/redeem",
		"/shop/settings",
		"/shop/publish",
		"/shop/credit",
	])
		await assert.rejects(call(p, {}, false), code(401));
	assert.equal(await call("/some-other-feature"), null);
	db.exec("UPDATE ps_wishes SET deadline=0 WHERE visible=1");
	assert.equal((await call("/shop", null, false)).catalog.items.length, 0);
	await assert.rejects(
		call("/shop/redeem", { id: 1, role: "self" }),
		code(409),
	);
});
test("redemption retries, rewards, fulfillment and balance checks stay atomic", async (t) => {
	const { call, db } = setup(t);
	await call("/shop/publish", listed);
	await call("/shop/publish", { ...listed, mode: "instant" });
	const op = { id: 1, role: "self", token: crypto.randomUUID() };
	await Promise.all([call("/shop/redeem", op), call("/shop/redeem", op)]);
	let view = await call("/shop");
	assert.equal(view.balances.self.available, 2);
	assert.equal(view.ledger.items.length, 1);
	assert.deepEqual(
		(await call("/shop", null, false)).catalog.items.map((w) => w.id),
		[2],
	);
	await assert.rejects(call("/shop/redeem", { ...op, id: 2 }), code(409));
	await assert.rejects(
		call("/shop/redeem", { id: 2, role: "self" }),
		code(409),
	);
	await call("/shop/credit", { role: "self", amount: 3, note: "补录" });
	await call("/shop/redeem", { id: 2, role: "self" });
	await call("/shop/use", { id: 2, role: "self" });
	await call("/shop/use", { id: 1, role: "self" });
	await assert.rejects(
		call("/shop/confirm", { id: 1, role: "self" }),
		code(409),
	);
	await call("/shop/cancel", { id: 1, role: "self" });
	await call("/shop/use", { id: 1, role: "self" });
	await call("/shop/confirm", { id: 1, role: "partner" });
	view = await call("/shop");
	assert.deepEqual(
		view.wishes.items.map((x) => x.state),
		["used", "used"],
	);
	assert.equal(view.balances.self.available, 0);
	await call("/shop/publish", listed);
	await call("/shop/credit", { role: "self", amount: 5, note: "测试回滚" });
	db.exec(
		"CREATE TRIGGER deny_state BEFORE UPDATE ON ps_wishes BEGIN SELECT RAISE(ABORT,'rollback'); END",
	);
	await assert.rejects(
		call("/shop/redeem", { id: 3, role: "self" }),
		/rollback/,
	);
	assert.equal((await call("/shop")).balances.self.available, 5);
});
test("preset lifecycle and configurable shop limits", async (t) => {
	const { call } = setup(t);
	assert.equal((await call("/shop")).presets.items.length, 11);
	await call("/shop/preset", {
		title: "心愿",
		description: "一段时间",
		mode: "instant",
	});
	await call("/shop/preset", {
		id: 12,
		title: "共读",
		description: "一本书",
		mode: "confirm",
	});
	await call("/shop/toggle-preset", { id: 12, active: 0 });
	assert.equal((await call("/shop")).presets.items[0].active, 0);
	await call("/shop/delete-preset", { id: 12 });
	await call("/shop/settings", { priceMin: 10, priceMax: 15 });
	await assert.rejects(call("/shop/publish", listed), code(400));
});
test("daily questions preserve explicit attribution and credit each perspective once", async (t) => {
	const { call, db } = setup(t);
	const { today: q } = await call("/affinity");
	const op = {
		day: q.day,
		role: "self",
		answer: [0],
		token: crypto.randomUUID(),
	};
	await call("/affinity/answer", op);
	await call("/affinity/answer", op);
	await assert.rejects(
		call("/affinity/answer", { ...op, token: crypto.randomUUID() }),
		code(409),
	);
	await call("/affinity/answer", { day: q.day, role: "partner", answer: [0] });
	assert.equal((await call("/shop")).balances.self.available, 12);
	assert.equal((await call("/shop")).balances.partner.available, 5);
	assert.deepEqual((await call("/affinity")).stats, { paired: 1, matches: 1 });
	await call("/affinity/question", {
		kind: "multi",
		category: "周末",
		prompt: "想去哪？",
		creator: "self",
		options: ["A", "B", "C"],
	});
	db.exec(
		"UPDATE ps_questions SET active=0 WHERE kind='single'; UPDATE ps_answers SET day='2001-01-01'; UPDATE ps_daily SET day='2001-01-01'; DELETE FROM ps_points WHERE source LIKE 'answer:%'",
	);
	await call("/affinity/settings", { reward: 8 });
	const multi = await call("/affinity");
	assert.equal(multi.today.kind, "multi");
	assert.equal(multi.today.reward, 8);
	assert.equal(multi.history.items[0].day, "2001-01-01");
	await assert.rejects(
		call("/affinity/answer", { day: q.day, role: "self", answer: [0, 0] }),
		code(400),
	);
	await call("/affinity/answer", { day: q.day, role: "self", answer: [2, 0] });
	assert.deepEqual((await call("/affinity")).today.self, [0, 2]);
});
test("cycle journal keeps perspectives separate, rejects overlaps and calculates date statistics", async (t) => {
	const { call } = setup(t);
	const p = {
		role: "self",
		start: "2025-01-01",
		end: "2025-01-04",
		note: "private",
	};
	await call("/cycles/period", p);
	await call("/cycles/period", { ...p, start: "2025-01-29", end: "" });
	await assert.rejects(
		call("/cycles/period", { ...p, start: "2025-01-02" }),
		code(409),
	);
	await assert.rejects(
		call("/cycles/period", { ...p, start: "2025-02-29" }),
		code(400),
	);
	await call("/cycles/period", { ...p, role: "partner" });
	let d = await call("/cycles?month=2025-01");
	assert.equal(d.stats.average, 28);
	assert.equal(d.stats.averagePeriod, 4);
	assert.equal(d.stats.expected, "2025-02-26");
	assert.equal(d.calendar.periods.length, 2);
	assert.equal((await call("/cycles?role=partner")).stats.count, 1);
	await call("/cycles/period", {
		...p,
		id: 2,
		start: "2025-01-29",
		end: "2025-02-02",
	});
	const entry = {
		role: "self",
		day: "2025-01-29",
		flow: "适中",
		mood: "平静",
		pain: 1,
		symptoms: ["腹痛"],
		note: "只在管理端显示",
		intimacy: { count: 1, protection: "未记录", outcome: "未记录" },
		token: crypto.randomUUID(),
	};
	await call("/cycles/log", entry);
	await call("/cycles/log", entry);
	await call("/cycles/log", {
		...entry,
		token: crypto.randomUUID(),
		note: "晚间",
	});
	d = await call("/cycles?month=2025-01");
	assert.equal(d.logs.items.length, 2);
	assert.deepEqual(d.calendar.logDates, ["2025-01-29"]);
	assert.equal((await call("/cycles?role=partner")).logs.items.length, 0);
	await assert.rejects(
		call("/cycles/delete-log", { id: 1, role: "partner" }),
		code(404),
	);
	await call("/cycles/delete-log", { id: 1, role: "self" });
	await call("/cycles/delete-period", { id: 2, role: "self" });
	await call("/cycles/settings", { cycleDays: 30 });
	assert.equal((await call("/cycles")).stats.expected, "2025-01-31");
});

test("owner journal forms submit to the real handlers and public shop renders text safely", async (t) => {
	const { Window } = await import("happy-dom");
	const { renderPersonal } = await import("../public/our-story/personal.js");
	const w = new Window();
	const oldDocument = globalThis.document;
	const oldWindow = globalThis.window;
	globalThis.document = w.document;
	globalThis.window = w;
	t.after(async () => {
		globalThis.document = oldDocument;
		globalThis.window = oldWindow;
		await w.happyDOM.close();
	});
	const { call } = setup(t);
	const panel = w.document.createElement("section");
	w.document.body.append(panel);
	let admin = true;
	const render = (section) =>
		renderPersonal(panel, section, {
			admin,
			api: (path, opts) => call(path, opts?.body, admin),
		});
	const field = (f, title) =>
		Array.from(f.querySelectorAll("label")).find(
			(l) => l.querySelector("span")?.textContent === title,
		)?.lastElementChild;
	const submit = async (f) => {
		f.dispatchEvent(new w.Event("submit", { cancelable: true }));
		const deadline = Date.now() + 3000;
		while (f.isConnected && Date.now() < deadline) {
			await new Promise((resolve) => setTimeout(resolve, 5));
		}
		assert.equal(f.isConnected, false, f.querySelector("output")?.textContent);
	};
	await render("cycles");
	const diary = [...panel.querySelectorAll("form")].find(
		(f) => f.querySelector("button")?.textContent === "保存日记",
	);
	assert.ok(diary);
	field(diary, "补充说明").value = "仅管理员可读";
	await submit(diary);
	assert.equal(
		(await call("/cycles")).logs.items[0].entry.note,
		"仅管理员可读",
	);
	await render("affinity");
	const answerForm = [...panel.querySelectorAll("form")].find(
		(f) => f.querySelector("button")?.textContent === "记录对方的答案",
	);
	answerForm.querySelector("input[type=radio]").checked = true;
	await submit(answerForm);
	assert.deepEqual((await call("/affinity")).today.partner, [0]);
	await render("shop");
	const publish = [...panel.querySelectorAll("form")].find(
		(f) => f.querySelector("button")?.textContent === "上架",
	);
	field(publish, "心愿名称").value = "<img src=x>";
	field(publish, "公开上架").checked = true;
	await submit(publish);
	admin = false;
	await render("shop");
	assert.match(panel.textContent, /<img src=x>/);
	assert.equal(panel.querySelector("img"), null);
	assert.equal(panel.querySelector("form"), null);
});
