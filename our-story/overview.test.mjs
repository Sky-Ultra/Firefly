import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { storyOverview } from "./overview.mjs";
import { initContent } from "./content.mjs";
import { initPersonal } from "./personal.mjs";
import { storeWishCover, wishDetailRoute } from "./wish-covers.mjs";
import { json } from "./security.mjs";
const png =
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4////fwAJ+wP9KobjigAAAABJRU5ErkJggg==";
test("only available public records provide covers; editing and removing a wish cover updates shared media usage", async (t) => {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = {
		exec(q, ...args) {
			const rows = db
				.prepare(q)
				.all(
					...args.map((a) =>
						a instanceof ArrayBuffer ? new Uint8Array(a) : a,
					),
				);
			return Object.assign(rows, { toArray: () => rows, one: () => rows[0] });
		},
	};
	initContent(sql);
	initPersonal(sql);
	for (const [id, visibility] of [
		[1, "public"],
		[2, "locked"],
		[3, "private"],
	]) {
		sql.exec(
			"INSERT INTO story_records(id,kind,title,body,summary,day,mood,location,visibility,category,calendar,yearly,commentsOpen,salt,verifier) VALUES(?,'memories','Title','Body','','2026-12-01','','',?,'','solar',1,1,'','')",
			id,
			visibility,
		);
		sql.exec(
			"INSERT INTO story_photos(recordId,mime,size,caption,data) VALUES(?,'image/png',5,'',zeroblob(5))",
			id,
		);
	}
	const now = Date.now();
	for (const [id, visible, state, deadline] of [
		[1, 1, "listed", now + 3600000],
		[2, 0, "listed", now + 3600000],
		[3, 1, "used", now + 3600000],
		[4, 1, "listed", now - 1],
	]) {
		sql.exec(
			"INSERT INTO ps_wishes(id,title,description,visible,state,deadline) VALUES(?,'Wish','Public excerpt',?,?,?)",
			id,
			visible,
			state,
			deadline,
		);
		storeWishCover(sql, id, png);
	}
	const size = () => sql.exec("SELECT size FROM story_album_size").one().size;
	const before = size();
	storeWishCover(sql, 1, png);
	assert.equal(size(), before);
	const overview = storyOverview(sql, now);
	assert.deepEqual(
		overview.memories.map((x) => [x.id, x.cover]),
		[[1, 1]],
	);
	assert.deepEqual(
		overview.wishes.map((x) => [x.id, x.cover]),
		[[1, 1]],
	);
	const call = (path, method = "GET", admin = false, base64 = png) =>
		wishDetailRoute({
			sql,
			path,
			admin,
			method,
			input: async () => ({ base64 }),
			json,
		});
	assert.equal(
		(await call("/shop/1/cover")).headers.get("Cache-Control"),
		"private, no-store",
	);
	for (const i of [2, 3, 4]) {
		await assert.rejects(
			call("/shop/" + i + "/cover"),
			(e) => e.status === 404,
		);
		await assert.rejects(call("/shop/" + i), (e) => e.status === 404);
		assert.equal(
			(await call("/shop/" + i + "/cover", "GET", true)).status,
			200,
		);
	}
	await assert.rejects(call("/shop/1/cover", "PUT"), (e) => e.status === 401);
	await assert.rejects(
		call("/shop/1/cover", "DELETE"),
		(e) => e.status === 401,
	);
	await assert.rejects(
		call("/shop/1/cover", "PUT", true, btoa("<svg />")),
		(e) => e.status === 415,
	);
	await call("/shop/1/cover", "DELETE", true);
	assert.equal(before - size(), Buffer.from(png, "base64").length);
	assert.equal(storyOverview(sql, now).wishes[0].cover, null);
	initContent(sql);
	initPersonal(sql);
	assert.equal(storyOverview(sql, now).memories[0].cover, 1);
});
