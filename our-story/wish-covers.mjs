import { photoBase64Limit } from "../public/our-story/photo-format.js";
import { decodeStoryImage } from "./content.mjs";
import { fail } from "./security.mjs";

export function initWishCovers(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS ps_wish_covers(wishId INTEGER PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL, data BLOB NOT NULL)",
	);
	// The shared media counter includes both memory photos and wish covers.
	sql.exec(
		"CREATE TRIGGER IF NOT EXISTS ps_cover_insert AFTER INSERT ON ps_wish_covers BEGIN UPDATE story_album_size SET size=size+NEW.size WHERE id=1; END",
	);
	sql.exec(
		"CREATE TRIGGER IF NOT EXISTS ps_cover_update AFTER UPDATE OF size ON ps_wish_covers BEGIN UPDATE story_album_size SET size=size+NEW.size-OLD.size WHERE id=1; END",
	);
	sql.exec(
		"CREATE TRIGGER IF NOT EXISTS ps_cover_remove AFTER DELETE ON ps_wish_covers BEGIN UPDATE story_album_size SET size=size-OLD.size WHERE id=1; END",
	);
}

export function storeWishCover(sql, wishId, base64) {
	const { mime, bytes } = decodeStoryImage({ fail }, base64);
	const [usage] = sql.exec(
		"SELECT size - COALESCE((SELECT size FROM ps_wish_covers WHERE wishId=?),0) AS otherBytes FROM story_album_size WHERE id=1",
		wishId,
	);
	if (usage.otherBytes + bytes.length > 80 * 1024 * 1024)
		fail(409, "相册空间已满，请先移除旧照片。");
	sql.exec(
		`INSERT INTO ps_wish_covers(wishId,mime,size,data) VALUES(?,?,?,?) ON CONFLICT(wishId)
		DO UPDATE SET mime=excluded.mime,size=excluded.size,data=excluded.data`,
		wishId,
		mime,
		bytes.length,
		bytes.buffer,
	);
}

export async function wishDetailRoute({
	path,
	method,
	sql,
	admin,
	input,
	json,
}) {
	const match = /^\/shop\/([1-9]\d{0,12})(\/cover)?$/.exec(path);
	if (!match) return null;
	const id = Number(match[1]);
	if (method !== "GET" && !admin) fail(401, "请先以管理员身份登录。");
	const [wish] = sql.exec(
		`SELECT w.id,w.title,w.description,w.price,w.mode,w.deadline,c.wishId AS cover
		FROM ps_wishes w LEFT JOIN ps_wish_covers c ON c.wishId=w.id
		WHERE w.id=? AND (?=1 OR (w.visible=1 AND w.state='listed' AND w.deadline>?))`,
		id,
		Number(admin),
		Date.now(),
	);
	if (!wish) fail(404, "这份心愿暂时无法查看。");
	if (!match[2] && method === "GET") return json(wish);
	if (match[2]) {
		if (method === "GET") {
			const [image] = sql.exec(
				"SELECT mime,data FROM ps_wish_covers WHERE wishId=?",
				id,
			);
			if (!image) fail(404, "没有封面。");
			return new Response(image.data, {
				headers: {
					"Content-Type": image.mime,
					"Cache-Control": "private, no-store",
					"X-Content-Type-Options": "nosniff",
					"Cross-Origin-Resource-Policy": "same-origin",
					"Content-Security-Policy": "default-src 'none'; sandbox",
				},
			});
		}
		if (method === "PUT") {
			const body = await input(photoBase64Limit + 1024);
			storeWishCover(sql, id, body.base64);
			return json({ ok: true });
		}
		if (method === "DELETE") {
			sql.exec("DELETE FROM ps_wish_covers WHERE wishId=?", id);
			return json({ ok: true });
		}
	}
	fail(405, "请求方式有误。");
}
