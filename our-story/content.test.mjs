import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { initContent, handleContent } from "./content.mjs";
import { initSecurity, json, fail } from "./security.mjs";
import { anniversaryTiming } from "../public/our-story/content.js";

function setup(afterInit) {
	const db = new DatabaseSync(":memory:");
	const sql = {
		exec(query, ...args) {
			const statement = db.prepare(query);
			const rows = statement.all(
				...args.map((arg) =>
					arg instanceof ArrayBuffer ? new Uint8Array(arg) : arg,
				),
			);
			return { toArray: () => rows };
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
	initSecurity(sql);
	initContent(sql);
	afterInit?.(sql);
	return async function request(
		path,
		{
			method = "GET",
			body = {},
			admin = false,
			cookie = "",
			clientKey = "client",
		} = {},
	) {
		const req = new Request("https://example.org/api/story" + path, {
			headers: { Cookie: cookie },
		});
		return handleContent({
			path: path.split("?")[0],
			method,
			request: req,
			sql,
			storage,
			admin,
			clientKey,
			json,
			fail,
			input: async () => body,
		});
	};
}
const asAdmin = (method, body) => ({ method, body, admin: true });
const basic = { title: "标题", day: "2026-02-14", body: "私密正文" };
const png =
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg==";
const rejects = (promise, status) =>
	assert.rejects(promise, (e) => e.status === status);

test("body format migration preserves old text, Markdown whitespace, revision and locked visibility", async () => {
	const api = setup((sql) => {
		sql.exec("ALTER TABLE story_records DROP COLUMN bodyFormat");
		sql.exec(
			"INSERT INTO story_records(kind,title,body,summary,day,mood,location,visibility,category,calendar,yearly,commentsOpen,salt,verifier) VALUES('memories','Old','- literal','','2026-01-01','','','draft','','',0,1,'','')",
		);
		initContent(sql);
		initContent(sql);
	});
	const route = "/memories/1";
	const old = await (await api(route, asAdmin("GET"))).json();
	assert.equal(old.bodyFormat, "legacy");
	assert.equal(old.body, "- literal");
	await api(
		route,
		asAdmin("PUT", { ...basic, revision: 1, visibility: "draft" }),
	);
	assert.equal(
		(await (await api(route, asAdmin("GET"))).json()).bodyFormat,
		"legacy",
	);
	const markdown = {
		...basic,
		revision: 2,
		visibility: "locked",
		password: "word",
		body: "    code\n\ntext  \n",
		bodyFormat: "markdown",
	};
	await api(route, asAdmin("PUT", markdown));
	const visible = await (await api(route, asAdmin("GET"))).json();
	assert.equal(visible.bodyFormat, "markdown");
	assert.equal(visible.body, markdown.body);
	assert.equal((await (await api(route)).json()).bodyFormat, undefined);
	await rejects(
		api(
			route,
			asAdmin("PUT", { ...markdown, revision: 3, bodyFormat: "html" }),
		),
		400,
	);
});

test("locked lists, detail, media, comments, grants and drafts use the record's current visibility", async () => {
	const api = setup();
	await rejects(api("/memories", { method: "POST", body: basic }), 403);
	const body = {
		...basic,
		visibility: "locked",
		password: "private word",
		location: "隐秘地点",
	};
	const { id } = await (await api("/memories", asAdmin("POST", body))).json();
	const route = "/memories/" + id;
	const { id: photoId } = await (
		await api(
			route + "/photos",
			asAdmin("POST", { base64: png, caption: "私密照片" }),
		)
	).json();
	const photoRoute = route + "/photos/" + photoId;
	assert.deepEqual((await (await api("/memories")).json()).items, [
		{ id, title: basic.title, visibility: "locked", locked: true },
	]);
	assert.deepEqual(await (await api(route)).json(), {
		id,
		title: basic.title,
		visibility: "locked",
		locked: true,
	});
	await rejects(api(photoRoute), 404);
	await rejects(api(route + "/comments"), 404);
	await rejects(
		api(route + "/comments", {
			method: "POST",
			body: { name: "访客", body: "测试" },
		}),
		404,
	);
	await rejects(
		api(route + "/unlock", { method: "POST", body: { password: "oops" } }),
		403,
	);
	const unlocked = await api(route + "/unlock", {
		method: "POST",
		body: { password: body.password },
	});
	const setCookie = unlocked.headers.get("Set-Cookie");
	assert.match(setCookie, /HttpOnly; SameSite=Strict/);
	const cookie = setCookie.split(";")[0];
	const detail = await (await api(route, { cookie })).json();
	assert.equal(detail.body, basic.body);
	assert.equal(detail.verifier, undefined);
	assert.deepEqual(detail.photos, [{ id: photoId, caption: "私密照片" }]);
	const response = await api(photoRoute, { cookie });
	assert.equal(response.headers.get("Content-Type"), "image/png");
	assert.match(response.headers.get("Cache-Control"), /no-store/);
	assert.deepEqual(
		Buffer.from(await response.arrayBuffer()),
		Buffer.from(png, "base64"),
	);
	const edit = { ...body, revision: detail.revision, password: "changed word" };
	await api(route, asAdmin("PUT", edit));
	await rejects(api(photoRoute, { cookie }), 404);
	await rejects(api(route, asAdmin("PUT", edit)), 409);
	await api(
		route,
		asAdmin("PUT", { ...edit, revision: 2, visibility: "draft" }),
	);
	assert.deepEqual((await (await api("/memories")).json()).items, []);
	await rejects(api(route, { cookie }), 404);
	await rejects(api(photoRoute, { cookie }), 404);
	await api(route, asAdmin("DELETE"));
	await rejects(api(photoRoute, asAdmin("GET")), 404);
});

test("wrong passwords consume a shared per-visitor budget across retries", async () => {
	const api = setup();
	await api(
		"/memories",
		asAdmin("POST", { ...basic, visibility: "locked", password: "hush" }),
	);
	for (let i = 0; i < 5; i++)
		await rejects(
			api("/memories/1/unlock", {
				method: "POST",
				body: { password: "wrong" },
			}),
			403,
		);
	await rejects(
		api("/memories/1/unlock", { method: "POST", body: { password: "hush" } }),
		429,
	);
});

test("anniversary changes and image uploads enforce record ownership, visibility and image limits", async () => {
	const api = setup();
	const privateItem = {
		...basic,
		visibility: "private",
		category: "生日",
		calendar: "lunar",
		yearly: true,
	};
	await api("/anniversaries", asAdmin("POST", privateItem));
	assert.equal((await (await api("/anniversaries")).json()).items.length, 0);
	await rejects(api("/anniversaries/1"), 404);
	await rejects(
		api(
			"/anniversaries/1/photos",
			asAdmin("POST", { base64: btoa("<html>example</html>") }),
		),
		415,
	);
	await rejects(
		api(
			"/anniversaries/1/photos",
			asAdmin("POST", { base64: "x".repeat(1024 * 1024 + 1) }),
		),
		413,
	);
	await api("/anniversaries/1/photos", asAdmin("POST", { base64: png }));
	await api(
		"/anniversaries",
		asAdmin("POST", { ...privateItem, visibility: "public" }),
	);
	await rejects(api("/anniversaries/2/photos/1"), 404);
	await rejects(api("/anniversaries/2/photos/1", asAdmin("DELETE")), 404);
	await rejects(api("/anniversaries/1/photos/1"), 404);
	await api(
		"/anniversaries/1",
		asAdmin("PUT", { ...privateItem, visibility: "public", revision: 1 }),
	);
	assert.equal((await api("/anniversaries/1/photos/1")).status, 200);
	await api(
		"/anniversaries/1",
		asAdmin("PUT", { ...privateItem, visibility: "private", revision: 2 }),
	);
	await rejects(api("/anniversaries/1/photos/1"), 404);
	await rejects(
		api(
			"/anniversaries",
			asAdmin("POST", { ...privateItem, day: "2026-02-30" }),
		),
		400,
	);
});

test("guest messages, comments and replies wait for approval and follow parent moderation", async () => {
	const api = setup();
	const body = { name: "路过", body: "祝福" };
	await api("/memories", asAdmin("POST", { ...basic, visibility: "public" }));
	const created = await (
		await api("/messages", { method: "POST", body })
	).json();
	assert.equal(created.approved, false);
	assert.equal((await (await api("/messages")).json()).items.length, 0);
	await rejects(api("/moderation"), 403);
	await api("/moderation/1", asAdmin("PATCH", { approved: true }));
	await rejects(
		api("/memories/1/comments", {
			method: "POST",
			body: { ...body, parentId: 1 },
		}),
		400,
	);
	await api("/messages", { method: "POST", body: { ...body, parentId: 1 } });
	await api(
		"/moderation/2",
		asAdmin("PATCH", { approved: true, body: "修改后的回复" }),
	);
	let items = (await (await api("/messages")).json()).items;
	assert.equal(items[0].replyTo, body.name);
	assert.equal(items[0].body, "修改后的回复");
	await api("/moderation/1", asAdmin("PATCH", { approved: false }));
	assert.equal((await (await api("/messages")).json()).items.length, 0);
	await api("/moderation/1", asAdmin("DELETE"));
	assert.equal(
		(await (await api("/moderation", asAdmin("GET"))).json()).items.length,
		0,
	);
	await api("/memories/1/comments", { method: "POST", body });
	await api("/moderation/3", asAdmin("PATCH", { approved: true }));
	assert.equal(
		(await (await api("/memories/1/comments")).json()).items.length,
		1,
	);
	await api(
		"/memories/1",
		asAdmin("PUT", {
			...basic,
			visibility: "public",
			commentsOpen: false,
			revision: 1,
		}),
	);
	await rejects(api("/memories/1/comments", { method: "POST", body }), 403);
	await api("/memories/1", asAdmin("DELETE"));
	await rejects(api("/memories/1/comments"), 404);
});

test("visitor rate limit, descending pagination and validation", async () => {
	const api = setup(),
		body = { name: "visitor", body: "hello" };
	for (let i = 0; i < 4; i++) await api("/messages", { method: "POST", body });
	await rejects(api("/messages", { method: "POST", body }), 429);
	await rejects(
		api("/messages", { method: "POST", body: { name: "", body: "x" } }),
		400,
	);
	for (let i = 0; i < 13; i++)
		await api("/memories", asAdmin("POST", { ...basic, visibility: "public" }));
	const firstPage = await (await api("/memories")).json(),
		second = await (await api("/memories?page=2")).json();
	assert.equal(firstPage.items.length, 12);
	assert.equal(firstPage.more, true);
	assert.equal(firstPage.items[0].id, 13);
	assert.equal(second.items[0].id, 1);
	assert.equal(second.more, false);
	await rejects(api("/memories?page=0"), 400);
});

test("anniversary countdown handles lunar new year, leap day and past one-offs", () => {
	assert.equal(
		anniversaryTiming(
			{ day: "2024-02-10", yearly: true, calendar: "lunar" },
			"2026-02-16",
		),
		"还有 1 天 · 2026-02-17",
	);
	assert.equal(
		anniversaryTiming(
			{ day: "2024-02-29", yearly: true, calendar: "solar" },
			"2026-02-28",
		),
		"就是今天",
	);
	assert.equal(
		anniversaryTiming({ day: "2026-03-01", yearly: false }, "2026-03-03"),
		"已过去 2 天",
	);
});
