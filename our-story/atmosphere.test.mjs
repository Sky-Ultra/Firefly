import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { initContent } from "./content.mjs";
import { initSecurity } from "./security.mjs";
import { StoryBudget } from "./budget.mjs";
import { get, one, save } from "./preferences.mjs";
import { dailyAiLimit, initAtmosphere, nextAiDue } from "./atmosphere.mjs";

// The only native import is the SMTP transport. No test contacts a mail server.
const hook = registerHooks({
	resolve(specifier, ctx, next) {
		if (specifier === "cloudflare:sockets")
			return {
				url: "data:text/javascript,export function connect(){throw Error('unexpected SMTP connection')}",
				shortCircuit: true,
			};
		return next(specifier, ctx);
	},
});
const { initIntegrations, handleIntegrations, queueActivity, processActivity } =
	await import("./integrations.mjs");
hook.deregister();

function setup(t, legacy = false) {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = {
		exec(query, ...args) {
			const rows = db.prepare(query).all(...args);
			return Object.assign(rows, { toArray: () => rows });
		},
	};
	initContent(sql);
	initSecurity(sql);
	sql.exec(
		"CREATE TABLE story_preferences(key TEXT PRIMARY KEY,value TEXT NOT NULL)",
	);
	function memory(visibility = "public", title = "今夜的星星", open = 1) {
		return one(
			sql,
			`INSERT INTO story_records(kind,title,body,summary,day,mood,location,visibility,category,calendar,yearly,commentsOpen,salt,verifier)
			VALUES('memories',?,'在草地上一起看星星','private summary','2026-09-12','','',?,'','solar',0,?,'','') RETURNING id`,
			title,
			visibility,
			open,
		).id;
	}
	const recordId = memory();
	const due = Date.now() + 900000;
	if (legacy) {
		save(sql, "autoAI", true);
		save(sql, "persona", "原来的星星");
		save(sql, "pendingMemory", recordId);
		save(sql, "batchDue", due);
		sql.exec(
			"INSERT INTO story_notes(recordId,name,body,approved,owner,created) VALUES(?,'AI · 原来的星星','旧留言',1,0,'2026-09-01')",
			recordId,
		);
	}
	initIntegrations(sql);
	sql.exec("CREATE TABLE mock_hidden_kv(key TEXT PRIMARY KEY,value BLOB)");
	let alarm = null;
	const storage = {
		sql,
		kv: {
			get: (key) =>
				one(sql, "SELECT value FROM mock_hidden_kv WHERE key=?", key)?.value,
			put: (key, value) =>
				sql.exec(
					"INSERT OR REPLACE INTO mock_hidden_kv VALUES(?,?)",
					key,
					value,
				),
		},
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
		getAlarm: async () => alarm,
		setAlarm: async (at) => {
			alarm = at;
		},
		deleteAlarm: async () => {
			alarm = null;
		},
	};
	const calls = [];
	const env = {
		STORY_AI: {
			async run(model, payload) {
				calls.push({ model, payload });
				return { response: "一起看星星的夜晚真好。" };
			},
		},
	};
	const api = async (suffix = "", data, admin = true) => {
		const response = await handleIntegrations({
			path: "/integrations" + suffix,
			method: data ? "POST" : "GET",
			input: async () => data,
			sql,
			admin,
			env,
			storage,
		});
		return response.json();
	};
	const add = (name, extra) =>
		api("/member", {
			name,
			avatar: "🌙",
			personality: "喜欢短诗",
			enabled: true,
			chance: 100,
			delayMin: 1,
			delayMax: 1,
			...extra,
		});
	return { sql, storage, env, calls, api, add, recordId, due, memory };
}
const rejects = (promise, status) =>
	assert.rejects(promise, (e) => e.status === status);

test("schema upgrade preserves the old member, scheduled time, spent allowance and visible notes across restarts", async (t) => {
	const { sql, env, storage, recordId, due, api } = setup(t, true);
	initAtmosphere(sql);
	assert.equal((await api()).members[0].name, "原来的星星");
	assert.equal(nextAiDue(sql), due);
	assert.equal(get(sql, "pendingMemory"), null);
	sql.exec(
		"INSERT INTO story_limits VALUES('story-ai-daily',3,?)",
		Date.now() + 86400000,
	);
	assert.equal((await api()).aiUsed, 3);
	await processActivity(storage, env);
	assert.equal(await storage.getAlarm(), due);
	assert.equal(one(sql, "SELECT count(*) AS n FROM story_notes").n, 1);
	sql.exec("UPDATE story_ai_jobs SET due=0");
	await processActivity(storage, env);
	const notes = sql.exec(
		"SELECT name,approved,body FROM story_notes WHERE recordId=? ORDER BY id",
		recordId,
	);
	assert.deepEqual(
		notes.map((n) => [n.name, n.approved]),
		[
			["AI · 原来的星星", 1],
			["AI · 原来的星星", 0],
		],
	);
	assert.equal(await storage.getAlarm(), null);
	assert.equal((await api()).aiUsed, 4);
	await api("/remove-member", { id: 1, revision: 1 });
	initAtmosphere(sql);
	assert.equal((await api()).members.length, 0);
	assert.equal(notes[0].body, "旧留言");
});

test("admin-only member editing, manual author selection, public-only text input and immutable credit", async (t) => {
	const { api, add, sql, recordId, memory, calls } = setup(t);
	for (const path of [
		"",
		"/member",
		"/draft",
		"/publish",
		"/group",
		"/remove-member",
		"/persona",
	])
		await rejects(api(path, path ? {} : undefined, false), 401);
	const moon = await add("月亮");
	for (const id of [
		memory("draft"),
		memory("locked"),
		memory("public", "禁止评论", 0),
	])
		await rejects(api("/draft", { id, memberId: moon.id }), 404);
	assert.equal(calls.length, 0);
	const draft = await api("/draft", { id: recordId, memberId: moon.id });
	const { model, payload } = calls[0];
	assert.ok(model.startsWith("@cf/"));
	assert.equal(payload.max_tokens, 90);
	assert.match(payload.messages[0].content, /月亮.*喜欢短诗/);
	assert.deepEqual(payload.messages[1], {
		role: "user",
		content: "今夜的星星\n在草地上一起看星星",
	});
	assert.equal(one(sql, "SELECT count(*) AS n FROM story_notes").n, 0);
	await api("/publish", { ...draft, id: recordId, text: "审核后的诗" });
	const edit = { ...moon, enabled: true, name: "新月" };
	await api("/member", edit);
	await rejects(api("/member", edit), 409);
	await rejects(api("/publish", { ...draft, id: recordId }), 409);
	assert.equal(
		one(sql, "SELECT name FROM story_notes WHERE approved=1").name,
		"AI · 🌙 月亮",
	);
	await rejects(add("新月"), 409);
	await rejects(add("越界", { chance: 101 }), 400);
	await rejects(add("越界", { delayMax: 0 }), 400);
	await rejects(api("/group", { autoAI: true, voices: 9 }), 400);
	for (let i = 2; i < 8; i++) await add("成员" + i);
	await rejects(add("超员"), 409);
});

test("group participation respects opt-in, chances, current visibility, per-member delays and independent due times", async (t) => {
	const { storage, sql, env, recordId, api, memory, add, calls } = setup(t);
	const second = memory();
	const moon = await add("月亮", { delayMin: 2, delayMax: 2 });
	await add("静音", { chance: 0 });
	await add("离开", { enabled: false });
	await queueActivity(storage, { memoryId: recordId });
	assert.equal(await storage.getAlarm(), null);
	await api("/group", { autoAI: true, voices: 3 });
	await queueActivity(storage, { memoryId: recordId });
	await queueActivity(storage, { memoryId: second });
	await queueActivity(storage, { memoryId: second });
	assert.equal(one(sql, "SELECT count(*) AS n FROM story_ai_jobs").n, 4);
	const due = nextAiDue(sql);
	assert.ok(due <= Date.now() + 120000 && due > Date.now() + 110000);
	assert.equal(await storage.getAlarm(), due);
	sql.exec("UPDATE story_records SET visibility='locked' WHERE id=?", second);
	sql.exec("UPDATE story_ai_jobs SET due=0 WHERE memberId=?", moon.id);
	await processActivity(storage, env);
	assert.equal(calls.length, 1);
	assert.equal(
		one(sql, "SELECT name,approved FROM story_notes").name,
		"AI · 🌙 月亮",
	);
	assert.equal(one(sql, "SELECT approved FROM story_notes").approved, 0);
	assert.ok(nextAiDue(sql) > due);
	await api("/group", { autoAI: false, voices: 1 });
	assert.equal(nextAiDue(sql), undefined);
	assert.equal(await storage.getAlarm(), null);
});

test("privacy, deleted members and opting out during inference invalidate drafts", async (t) => {
	const { env, sql, storage, api, recordId, add } = setup(t);
	const m = await add("晚安");
	env.STORY_AI.run = async () => {
		sql.exec(
			"UPDATE story_records SET visibility='locked' WHERE id=?",
			recordId,
		);
		return { response: "old" };
	};
	await rejects(api("/draft", { id: recordId, memberId: m.id }), 409);
	sql.exec("UPDATE story_records SET visibility='public' WHERE id=?", recordId);
	env.STORY_AI.run = async () => {
		await api("/remove-member", { id: m.id, revision: m.revision });
		return { response: "old" };
	};
	await rejects(api("/draft", { id: recordId, memberId: m.id }), 409);
	await api("/group", { autoAI: true, voices: 1 });
	await queueActivity(storage, { memoryId: recordId });
	sql.exec("UPDATE story_ai_jobs SET due=0");
	env.STORY_AI.run = async () => {
		await api("/group", { autoAI: false, voices: 1 });
		await api("/group", { autoAI: true, voices: 1 });
		return { response: "obsolete" };
	};
	await processActivity(storage, env);
	assert.equal(one(sql, "SELECT count(*) AS n FROM story_notes").n, 0);
});

test("24 model attempts are shared by group and manual generation, reset at UTC midnight, and survive failures", async (t) => {
	const { api, sql, env, calls, storage, recordId } = setup(t);
	const [day] = new Date().toISOString().split("T");
	t.mock.timers.enable({ apis: ["Date"], now: Date.parse(day + "T23:58:00Z") });
	await api("/group", { autoAI: true, voices: 1 });
	await queueActivity(storage, { memoryId: recordId });
	sql.exec("UPDATE story_ai_jobs SET due=0");
	await processActivity(storage, env);
	for (let i = 1; i < dailyAiLimit; i++) await api("/draft", { id: recordId });
	await rejects(api("/draft", { id: recordId }), 429);
	assert.equal(calls.length, 24);
	t.mock.timers.tick(120001);
	env.STORY_AI.run = async () => {
		throw Error("provider unavailable");
	};
	await assert.rejects(api("/draft", { id: recordId }), /provider unavailable/);
	assert.equal((await api()).aiUsed, 1);
});

test("an AI alarm cannot send a pending visitor notice early", async (t) => {
	const { sql, env, storage, api, recordId } = setup(t);
	await api("/group", { autoAI: true, voices: 1 });
	await queueActivity(storage, { memoryId: recordId });
	sql.exec("UPDATE story_ai_jobs SET due=0");
	save(sql, "pendingNotice", true);
	const due = Date.now() + 900000;
	save(sql, "batchDue", due);
	await processActivity(storage, env);
	assert.equal(get(sql, "pendingNotice"), true);
	assert.equal(await storage.getAlarm(), due);
});

test("model excerpts omit inline photos and link destinations from a rich memory", async (t) => {
	const { sql, calls, api, recordId } = setup(t);
	sql.exec(
		"UPDATE story_records SET body=? WHERE id=?",
		"散步。![画面](photo:127) [相册](https://example.com/private?access=secret) data:image/png;base64,ABC123",
		recordId,
	);
	await api("/draft", { id: recordId });
	const excerpt = calls[0].payload.messages[1].content;
	assert.match(excerpt, /散步。.*相册/);
	assert.doesNotMatch(excerpt, /画面|127|example|secret|base64|ABC123/);
	sql.exec(
		"UPDATE story_records SET body=? WHERE id=?",
		"[散步](/album/(first)?private=abc) 来信 [星星](<relative/)private>) ![画面][photo-id]\n[photo-id]:\n /hidden?private=999",
		recordId,
	);
	await api("/draft", { id: recordId });
	assert.match(calls[1].payload.messages[1].content, /散步 来信 星星/);
	assert.doesNotMatch(
		calls[1].payload.messages[1].content,
		/private|hidden|photo-id|画面|album/,
	);
});

const remote = {
	baseUrl: "https://ai.provider.com/v1",
	protocol: "responses",
	model: "story-small",
};
const chat = {
	baseUrl: "https://second.provider.com/compatible-mode/v1",
	protocol: "chat",
	model: "story-chat",
};
const secret = "fixture-only-key";
function configureCredentials(env) {
	env.STORY_AI_PROVIDERS = JSON.stringify([
		{ baseUrl: remote.baseUrl, apiKey: secret },
		{ baseUrl: chat.baseUrl, protocol: "chat", apiKey: "other-fixture-key" },
	]);
}

test("provisioned services remain unused until owner selection, and only receive redacted public text", async (t) => {
	const { api, add, sql, env, calls, recordId, memory } = setup(t);
	configureCredentials(env);
	let requests = 0;
	t.mock.method(globalThis, "fetch", async (url, init) => {
		requests++;
		assert.equal(url, remote.baseUrl + "/responses");
		assert.equal(init.method, "POST");
		assert.equal(init.redirect, "manual");
		assert.equal(init.headers.Authorization, "Bearer " + secret);
		assert.ok(init.signal instanceof AbortSignal);
		const body = JSON.parse(init.body);
		assert.equal(body.model, remote.model);
		assert.equal(body.store, false);
		assert.equal(body.max_output_tokens, 90);
		assert.match(body.instructions, /月亮.*喜欢短诗/);
		assert.match(body.input, /星光/);
		assert.doesNotMatch(body.input, /photo:|private|example|secret/);
		return Response.json({
			output: [
				{
					type: "message",
					role: "assistant",
					content: [{ type: "output_text", text: "青石上的星光。" }],
				},
			],
		});
	});
	assert.equal((await api()).providers.length, 2);
	await api("/draft", { id: recordId });
	assert.equal(calls.length, 1);
	assert.equal(requests, 0);
	const moon = await add("月亮", { provider: remote });
	assert.deepEqual(moon.provider, remote);
	assert.equal(requests, 0);
	assert.ok(!JSON.stringify(await api()).includes(secret));
	assert.ok(
		!JSON.stringify(sql.exec("SELECT * FROM story_preferences")).includes(
			secret,
		),
	);
	await rejects(api("/draft", { id: recordId, memberId: moon.id }, false), 401);
	for (const id of [
		memory("locked"),
		memory("draft"),
		memory("public", "关闭", 0),
	])
		await rejects(api("/draft", { id, memberId: moon.id }), 404);
	assert.equal(requests, 0);
	sql.exec(
		"UPDATE story_records SET body=? WHERE id=?",
		"星光 ![图](photo:42) [链接](https://example.org/?secret=1)",
		recordId,
	);
	const draft = await api("/draft", { id: recordId, memberId: moon.id });
	assert.equal(draft.text, "青石上的星光。");
	assert.equal(draft.aiUsed, 2);
	assert.equal(requests, 1);
	const { provider, ...legacyEdit } = moon;
	assert.deepEqual(
		(await api("/member", { ...legacyEdit, name: "新月", enabled: true }))
			.provider,
		provider,
	);
	delete env.STORY_AI_PROVIDERS;
	await rejects(api("/draft", { id: recordId, memberId: moon.id }), 503);
	assert.equal(requests, 1);
	assert.equal(calls.length, 1);
});

test("a provider key is tied to the exact configured public base and protocol", async (t) => {
	const { env, api, add } = setup(t);
	const fetch = t.mock.method(globalThis, "fetch", () => {
		throw Error("unexpected network access");
	});
	for (const baseUrl of [
		"http://api.provider.com/v1",
		"https://127.0.0.1",
		"https://0x7f000001",
		"https://[::1]/v1",
		"https://169.254.169.254/v1",
		"https://redis",
		"https://a.localhost",
		"https://box.home.arpa",
		"https://a.internal",
		"https://ai.xiaoxiaoboluo.cn",
		"https://example.org:8443/v1",
		"https://alice@example.org/v1",
		"https://api.provider.com/v1?x=1",
		"https://api.provider.com/v1#frag",
		"https://api.provider.com/v1/../elsewhere",
	]) {
		env.STORY_AI_PROVIDERS = JSON.stringify([{ baseUrl, apiKey: secret }]);
		assert.deepEqual((await api()).providers, []);
		await rejects(add("无效服务", { provider: { ...remote, baseUrl } }), 400);
	}
	configureCredentials(env);
	for (const provider of [
		{ ...remote, baseUrl: remote.baseUrl + "/other" },
		{ ...remote, protocol: "chat" },
		{ ...remote, baseUrl: "https://unconfigured.com/v1" },
		{ ...remote, model: "bad\nmodel" },
	])
		await rejects(add("无效服务", { provider }), 400);
	assert.equal((await api()).members.length, 1);
	assert.equal((await api()).aiUsed, 0);
	assert.equal(fetch.mock.callCount(), 0);
});

test("external alarms and manual Workers AI share one daily cap; provider changes invalidate pending drafts", async (t) => {
	const { sql, storage, env, api, add, recordId, calls } = setup(t);
	configureCredentials(env);
	const moon = await add("月亮", { provider: chat });
	const first = (await api()).members[0];
	await api("/member", { ...first, enabled: false });
	let invalidate = true;
	const fetch = t.mock.method(globalThis, "fetch", async (url, init) => {
		assert.equal(url, chat.baseUrl + "/chat/completions");
		assert.equal(init.headers.Authorization, "Bearer other-fixture-key");
		assert.equal(JSON.parse(init.body).max_tokens, 90);
		if (invalidate) {
			invalidate = false;
			await api("/member", { ...moon, enabled: true, provider: null });
		}
		return Response.json({
			choices: [{ message: { content: "来自月亮的草稿" } }],
		});
	});
	await rejects(api("/draft", { id: recordId, memberId: moon.id }), 409);
	await api("/draft", { id: recordId, memberId: moon.id });
	assert.equal(calls.length, 1);
	const latest = (await api()).members.find((m) => m.id === moon.id);
	await api("/member", { ...latest, enabled: true, provider: chat });
	await api("/group", { autoAI: true, voices: 1 });
	await queueActivity(storage, { memoryId: recordId });
	sql.exec("UPDATE story_ai_jobs SET due=0");
	await processActivity(storage, env);
	assert.equal(one(sql, "SELECT approved FROM story_notes").approved, 0);
	for (let i = 3; i < 24; i++)
		await api("/draft", { id: recordId, memberId: moon.id });
	await rejects(api("/draft", { id: recordId, memberId: moon.id }), 429);
	assert.equal(fetch.mock.callCount() + calls.length, 24);
	assert.equal(await storage.getAlarm(), null);
});

test("failed, oversize and credential-echoing responses stay private and count once", async (t) => {
	const { api, env, add, recordId } = setup(t);
	configureCredentials(env);
	const moon = await add("月亮", { provider: remote });
	const results = [
		() =>
			new Response(secret, {
				status: 307,
				headers: { Location: "https://elsewhere.org" },
			}),
		() => new Response(secret, { status: 401 }),
		() => new Response("bad JSON " + secret),
		() => Response.json({ output_text: secret }),
		() => Response.json({ output_text: "x".repeat(24577) }),
		() => {
			throw Error(secret);
		},
	];
	const fetch = t.mock.method(globalThis, "fetch", () => results.shift()());
	while (results.length)
		await assert.rejects(
			api("/draft", { id: recordId, memberId: moon.id }),
			(error) => error.status === 502 && !error.message.includes(secret),
		);
	assert.equal(fetch.mock.callCount(), 6);
	assert.equal((await api()).aiUsed, 6);
});

test("provider edits share the ordinary owner mutation budget and consume no inference attempts", async (t) => {
	const { api, sql } = setup(t);
	const budget = new StoryBudget(sql);
	const admit = () =>
		budget.admit({ admin: true, method: "POST", path: "/integrations/member" });
	let m = (await api()).members[0];
	for (let i = 0; i < 400; i++) {
		admit();
		m = await api("/member", {
			...m,
			enabled: true,
			provider: {
				...remote,
				custom: true,
				model: "model-" + i,
				apiKey: i ? "" : secret,
			},
		});
	}
	assert.throws(
		admit,
		(e) => e.status === 429 && e.bucket === "adminMutations",
	);
	assert.equal((await api()).aiUsed, 0);
});

test("owners can configure a private per-member key, retain it only at the same destination, and clear it", async (t) => {
	const { env, api, sql, add, recordId } = setup(t);
	delete env.STORY_AI;
	const custom = { ...remote, custom: true };
	const m = await add("自定义成员", {
		provider: { ...custom, apiKey: secret },
	});
	assert.deepEqual(m.provider, custom);
	const pref = "aiMemberProvider:" + m.id;
	const stored = get(sql, pref);
	assert.ok(stored.sealedKey);
	for (const payload of [await api(), m]) {
		assert.ok(!JSON.stringify(payload).includes(secret));
		assert.ok(!JSON.stringify(payload).includes(stored.sealedKey));
	}
	assert.ok(
		!JSON.stringify(sql.exec("SELECT * FROM story_preferences")).includes(
			secret,
		),
	);
	let expectedKey = secret,
		endpoint = remote.baseUrl;
	const fetch = t.mock.method(globalThis, "fetch", async (url, init) => {
		assert.equal(init.headers.Authorization, "Bearer " + expectedKey);
		assert.equal(url, endpoint + "/responses");
		return Response.json({ output_text: "模拟草稿" });
	});
	await api("/draft", { id: recordId, memberId: m.id });
	let updated = await api("/member", {
		...m,
		enabled: true,
		provider: { ...custom, model: "v2", apiKey: "" },
	});
	assert.equal(get(sql, pref).sealedKey, stored.sealedKey);
	for (const change of [
		{ baseUrl: remote.baseUrl + "/other" },
		{ protocol: "chat" },
	])
		await rejects(
			api("/member", {
				...updated,
				enabled: true,
				provider: { ...custom, ...change },
			}),
			400,
		);
	for (const baseUrl of [
		"https://127.0.0.1",
		"https://site.internal",
		"https://a.xiaoxiaoboluo.cn",
		"https://host.com/?key=secret",
	])
		await rejects(
			api("/member", {
				...updated,
				enabled: true,
				provider: { ...custom, baseUrl, apiKey: "new-key" },
			}),
			400,
		);
	endpoint = chat.baseUrl;
	expectedKey = "replacement-key";
	updated = await api("/member", {
		...updated,
		enabled: true,
		provider: { ...custom, baseUrl: endpoint, apiKey: expectedKey },
	});
	assert.notEqual(get(sql, pref).sealedKey, stored.sealedKey);
	await api("/draft", { id: recordId, memberId: m.id });
	const other = await add("另一位");
	save(sql, "aiMemberProvider:" + other.id, get(sql, pref));
	await rejects(api("/draft", { id: recordId, memberId: other.id }), 503);
	save(sql, pref, { ...get(sql, pref), baseUrl: remote.baseUrl });
	await rejects(api("/draft", { id: recordId, memberId: m.id }), 503);
	assert.equal(fetch.mock.callCount(), 2);
	await api("/member", { ...updated, enabled: true, provider: null });
	assert.equal(get(sql, pref), null);
	await rejects(api("/draft", { id: recordId, memberId: m.id }), 503);
});

test("admin can add and select a distinct persona, review its draft and publish from the integration panel", async (t) => {
	const { Window } = await import("happy-dom");
	const { renderIntegrations } = await import(
		"../public/our-story/integrations.js"
	);
	const w = new Window(),
		panel = w.document.createElement("section");
	const doc = globalThis.document;
	globalThis.document = w.document;
	t.after(async () => {
		globalThis.document = doc;
		await w.happyDOM.close();
	});
	const { api, sql, calls, env } = setup(t);
	configureCredentials(env);
	let budgetReads = 0;
	const request = (path, opts) => {
		if (path !== "/budget")
			return api(path.slice("/integrations".length), opts?.body);
		if (++budgetReads === 1) throw Error("用量暂时不可用");
		return { buckets: {}, photoBytes: 0, databaseBytes: 0 };
	};
	await renderIntegrations(panel, "integrations", {
		api: request,
		admin: true,
	});
	const field = (label) =>
		[...panel.querySelectorAll("label")].find(
			(l) => l.firstChild.textContent === label,
		).lastElementChild;
	const set = (label, value) => {
		const input = field(label);
		input.value = value;
		input.dispatchEvent(new w.Event("change"));
	};
	const click = async (label) => {
		const btn = [...panel.querySelectorAll("button")].find(
			(b) => b.textContent === label,
		);
		assert.equal(btn.disabled, false, label);
		btn.click();
		await new Promise((r) => setImmediate(r));
		return panel.querySelector("[role=status]").textContent;
	};
	set("编辑成员", "");
	set("角色名", "夜航");
	await click("重新读取用量");
	assert.equal(budgetReads, 2);
	assert.equal(field("角色名").value, "夜航");
	set("人设与说话风格", "用一句俏皮的日常比喻");
	set("文字或表情头像", "✨");
	assert.match(await click("保存成员"), /已保存成员/);
	assert.equal((await api()).members[1].personality, "用一句俏皮的日常比喻");
	set("发言成员", "2");
	assert.match(await click("生成草稿"), /草稿已生成/);
	assert.match(calls[0].payload.messages[0].content, /夜航.*俏皮/);
	set("发言成员", "1");
	assert.equal(field("留言草稿").value, "");
	assert.match(await click("审核并发布"), /先选择成员/);
	set("发言成员", "2");
	await click("生成草稿");
	set("留言草稿", "修改后的留言");
	assert.match(await click("审核并发布"), /已发布/);
	const note = one(sql, "SELECT name,body,approved FROM story_notes");
	assert.deepEqual(
		[note.name, note.body, note.approved],
		["AI · ✨ 夜航", "修改后的留言", 1],
	);
	set("编辑成员", "2");
	set("模型服务", remote.baseUrl);
	set("外部模型名称", remote.model);
	assert.match(await click("保存成员"), /已保存成员/);
	const custom = (await api()).members[1];
	assert.deepEqual(custom.provider, remote);
	const fetch = t.mock.method(globalThis, "fetch", async () =>
		Response.json({ output_text: "模拟外部草稿" }),
	);
	set("发言成员", "2");
	assert.match(await click("生成草稿"), /草稿已生成/);
	assert.equal(field("留言草稿").value, "模拟外部草稿");
	assert.equal(fetch.mock.callCount(), 1);
	set("模型服务", "");
	assert.match(await click("保存成员"), /已保存成员/);
	assert.equal((await api()).members[1].provider, null);
	set("模型服务", "custom");
	set("API 基础地址", remote.baseUrl);
	set("API 协议", "responses");
	set("API Key", secret);
	set("外部模型名称", remote.model);
	assert.match(await click("保存成员"), /已保存成员/);
	assert.equal(field("API Key").value, "");
	assert.match(field("API Key").placeholder, /已保存/);
	assert.deepEqual((await api()).members[1].provider, {
		...remote,
		custom: true,
	});
	assert.match(await click("生成草稿"), /草稿已生成/);
	assert.equal(fetch.mock.callCount(), 2);
});
