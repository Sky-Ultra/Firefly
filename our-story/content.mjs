import { consume, equal, passwordVerifier, random } from "./security.mjs";

const pageSize = 12;
const photoLimit = 768 * 1024;
const categories = [
	"恋爱",
	"生日",
	"里程碑",
	"初遇",
	"旅行",
	"节日",
	"约定",
	"家庭",
	"结婚",
	"其他",
];
const first = (sql, query, ...params) =>
	sql.exec(query, ...params).toArray()[0];
const fields =
	"id, kind, title, body, bodyFormat, summary, day, mood, location, visibility, category, calendar, yearly, commentsOpen, revision";

export function initContent(sql) {
	const statements = [
		`CREATE TABLE IF NOT EXISTS story_records (
			id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
			summary TEXT NOT NULL, day TEXT NOT NULL, mood TEXT NOT NULL, location TEXT NOT NULL,
			visibility TEXT NOT NULL, category TEXT NOT NULL, calendar TEXT NOT NULL,
			yearly INTEGER NOT NULL, commentsOpen INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
			salt TEXT NOT NULL, verifier TEXT NOT NULL)`,
		"CREATE INDEX IF NOT EXISTS story_record_list ON story_records(kind,day DESC,id DESC)",
		"CREATE TABLE IF NOT EXISTS story_photos (id INTEGER PRIMARY KEY AUTOINCREMENT, recordId INTEGER NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, caption TEXT NOT NULL, data BLOB NOT NULL)",
		"CREATE INDEX IF NOT EXISTS story_photo_owner ON story_photos(recordId,id)",
		"CREATE TABLE IF NOT EXISTS story_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, recordId INTEGER, parentId INTEGER, name TEXT NOT NULL, body TEXT NOT NULL, approved INTEGER NOT NULL, owner INTEGER NOT NULL, created TEXT NOT NULL)",
		"CREATE INDEX IF NOT EXISTS story_note_list ON story_notes(recordId, id DESC)",
		"CREATE INDEX IF NOT EXISTS story_note_thread ON story_notes(parentId)",
		"CREATE TABLE IF NOT EXISTS story_unlocks (token TEXT PRIMARY KEY, recordId INTEGER NOT NULL, expires INTEGER NOT NULL)",
		"CREATE INDEX IF NOT EXISTS story_unlock_owner ON story_unlocks(recordId)",
		"CREATE INDEX IF NOT EXISTS story_unlock_expiry ON story_unlocks(expires)",
	];
	for (const query of statements) sql.exec(query);
	// Older records use the original, limited text formatter until explicitly converted.
	if (
		!sql
			.exec("PRAGMA table_info(story_records)")
			.toArray()
			.some((col) => col.name === "bodyFormat")
	)
		sql.exec(
			"ALTER TABLE story_records ADD COLUMN bodyFormat TEXT NOT NULL DEFAULT 'legacy'",
		);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_album_size(id INTEGER PRIMARY KEY, size INTEGER NOT NULL)",
	);
	if (!first(sql, "SELECT size FROM story_album_size WHERE id=1"))
		sql.exec(
			"INSERT INTO story_album_size SELECT 1,coalesce(sum(size),0) FROM story_photos",
		);
	sql.exec(
		"CREATE TRIGGER IF NOT EXISTS story_album_add AFTER INSERT ON story_photos BEGIN UPDATE story_album_size SET size=size+NEW.size WHERE id=1; END",
	);
	sql.exec(
		"CREATE TRIGGER IF NOT EXISTS story_album_remove AFTER DELETE ON story_photos BEGIN UPDATE story_album_size SET size=size-OLD.size WHERE id=1; END",
	);
}

function page(ctx, query, ...params) {
	const number = Number(new URL(ctx.request.url).searchParams.get("page") || 1);
	if (!Number.isSafeInteger(number) || number < 1 || number > 10000)
		ctx.fail(400, "页码无效。");
	const rows = ctx.sql
		.exec(
			query + " LIMIT ? OFFSET ?",
			...params,
			pageSize + 1,
			(number - 1) * pageSize,
		)
		.toArray();
	return {
		items: rows.slice(0, pageSize),
		page: number,
		more: rows.length > pageSize,
	};
}

function requireAdmin(ctx) {
	if (!ctx.admin) ctx.fail(403, "需要管理员登录。");
}

function stringField(ctx, value, max, required = false) {
	if (value == null) value = "";
	if (
		typeof value !== "string" ||
		value.length > max ||
		(required && !value.trim())
	)
		ctx.fail(400, "请检查文字内容与长度。");
	return value.trim();
}

function options(ctx, value, choices) {
	if (!choices.includes(value)) ctx.fail(400, "选项无效。");
	return value;
}

function record(ctx, id, kind) {
	const row = first(
		ctx.sql,
		"SELECT * FROM story_records WHERE id=? AND kind=?",
		id,
		kind,
	);
	if (!row || (!ctx.admin && ["draft", "private"].includes(row.visibility)))
		ctx.fail(404, "没有找到这条记录。");
	return row;
}

function canRead(ctx, row) {
	if (ctx.admin || row.visibility === "public") return true;
	if (row.visibility !== "locked") return false;
	const key = "__Secure-story_read_" + row.id + "=";
	const cookie = (ctx.request.headers.get("Cookie") || "")
		.split(";")
		.map((s) => s.trim())
		.find((s) => s.startsWith(key));
	const token = cookie?.slice(key.length);
	return (
		!!token &&
		/^[0-9a-f]{64}$/.test(token) &&
		!!first(
			ctx.sql,
			"SELECT 1 FROM story_unlocks WHERE token=? AND recordId=? AND expires>?",
			token,
			row.id,
			Date.now(),
		)
	);
}

function detail(ctx, row) {
	if (!canRead(ctx, row))
		return { id: row.id, title: row.title, visibility: "locked", locked: true };
	const visible = Object.fromEntries(
		fields.split(", ").map((key) => [key, row[key]]),
	);
	visible.photos = ctx.sql
		.exec(
			"SELECT id,caption FROM story_photos WHERE recordId=? ORDER BY id",
			row.id,
		)
		.toArray();
	return visible;
}

function listRecords(ctx, kind) {
	const result = page(
		ctx,
		`SELECT id, title, day, mood, location, visibility, category, calendar, yearly,
		CASE WHEN summary='' THEN substr(body,1,110) ELSE summary END AS summary,
		(SELECT id FROM story_photos WHERE recordId=r.id ORDER BY id LIMIT 1) AS cover
		FROM story_records r WHERE kind=? AND (? OR visibility IN ('public','locked')) ORDER BY day DESC,id DESC`,
		kind,
		ctx.admin ? 1 : 0,
	);
	result.items = result.items.map((row) =>
		canRead(ctx, row)
			? row
			: { id: row.id, title: row.title, visibility: "locked", locked: true },
	);
	return ctx.json(result);
}

async function saveRecord(ctx, kind, id) {
	requireAdmin(ctx);
	const data = await ctx.input(70000);
	const previous = id ? record(ctx, id, kind) : null;
	if (previous && data.revision !== previous.revision)
		ctx.fail(409, "记录已更新，请重新打开后再编辑。");
	const memory = kind === "memories";
	const title = stringField(ctx, data.title, 100, true);
	const day = stringField(ctx, data.day, 10, true);
	const date = new Date(day + "T00:00:00Z");
	if (
		!/^\d{4}-\d\d-\d\d$/.test(day) ||
		!Number.isFinite(+date) ||
		date.toISOString().slice(0, 10) !== day ||
		day < "1901-01-01" ||
		day > "2100-12-31"
	)
		ctx.fail(400, "请填写 1901 至 2100 年间的有效日期。");
	const visibility = options(
		ctx,
		data.visibility,
		memory ? ["public", "draft", "locked"] : ["public", "private"],
	);
	const body = data.body ?? "";
	if (typeof body !== "string" || body.length > 12000)
		ctx.fail(400, "正文最多 12000 个字符。");
	const bodyFormat = options(
		ctx,
		data.bodyFormat ?? previous?.bodyFormat ?? "legacy",
		["legacy", "markdown"],
	);
	const values = [
		kind,
		title,
		body,
		bodyFormat,
		stringField(ctx, data.summary, 200),
		day,
		stringField(ctx, data.mood, 32),
		stringField(ctx, data.location, 100),
		visibility,
		memory ? "" : options(ctx, data.category || "恋爱", categories),
		memory ? "" : options(ctx, data.calendar || "solar", ["solar", "lunar"]),
		!memory && data.yearly !== false ? 1 : 0,
		memory && data.commentsOpen !== false ? 1 : 0,
	];
	let salt = "",
		verifier = "";
	if (visibility === "locked") {
		if (data.password == null || data.password === "") {
			if (!previous?.verifier) ctx.fail(400, "请设置访问密码。");
			({ salt, verifier } = previous);
		} else {
			if (
				typeof data.password !== "string" ||
				data.password.length < 4 ||
				data.password.length > 128
			)
				ctx.fail(400, "访问密码需为 4 至 128 个字符。");
			salt = random().slice(0, 32);
			verifier = await passwordVerifier(data.password, salt);
		}
	}
	const columns =
		"kind,title,body,bodyFormat,summary,day,mood,location,visibility,category,calendar,yearly,commentsOpen,salt,verifier".split(
			",",
		);
	values.push(salt, verifier);
	const saved = ctx.storage.transactionSync(() => {
		if (!id)
			return first(
				ctx.sql,
				`INSERT INTO story_records (${columns}) VALUES (${columns.map(() => "?")}) RETURNING id`,
				...values,
			);
		const updated = first(
			ctx.sql,
			`UPDATE story_records SET ${columns.map((key) => key + "=?")},revision=revision+1 WHERE id=? AND revision=? RETURNING id`,
			...values,
			id,
			previous.revision,
		);
		if (!updated) ctx.fail(409, "记录已更新，请重新打开后再编辑。");
		if (salt !== previous.salt)
			ctx.sql.exec("DELETE FROM story_unlocks WHERE recordId=?", id);
		return updated;
	});
	if (
		memory &&
		visibility === "public" &&
		data.commentsOpen !== false &&
		(!previous || previous.visibility === "draft")
	) {
		ctx.activity?.({ memoryId: saved.id });
	}
	return ctx.json(saved, id ? 200 : 201);
}

async function unlock(ctx, id) {
	const { password } = await ctx.input(1500);
	const row = record(ctx, id, "memories");
	if (row.visibility !== "locked") ctx.fail(404, "没有找到加锁回忆。");
	if (typeof password !== "string" || !password || password.length > 128)
		ctx.fail(400, "请输入访问密码。");
	consume(ctx.sql, "story-read:" + ctx.clientKey, 5, 15 * 60000);
	if (!equal(await passwordVerifier(password, row.salt), row.verifier))
		ctx.fail(403, "访问密码有误。");
	const latest = record(ctx, id, "memories");
	if (latest.salt !== row.salt || latest.visibility !== "locked")
		ctx.fail(409, "记录已更新，请刷新重试。");
	const token = random();
	ctx.sql.exec("DELETE FROM story_unlocks WHERE expires<=?", Date.now());
	ctx.sql.exec(
		"INSERT INTO story_unlocks VALUES (?,?,?)",
		token,
		id,
		Date.now() + 3600000,
	);
	return ctx.json({ ok: true }, 200, {
		"Set-Cookie": `__Secure-story_read_${id}=${token}; Path=/api/story/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict`,
	});
}

function deleteRecord(ctx, row) {
	requireAdmin(ctx);
	ctx.storage.transactionSync(() => {
		for (const table of ["story_photos", "story_notes", "story_unlocks"])
			ctx.sql.exec(`DELETE FROM ${table} WHERE recordId=?`, row.id);
		ctx.sql.exec("DELETE FROM story_records WHERE id=?", row.id);
	});
	return ctx.json({ ok: true });
}

function photoType(bytes) {
	const starts = (signature) => signature.every((v, i) => bytes[i] === v);
	if (starts([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]))
		return "image/png";
	if (starts([255, 216, 255]) && bytes.at(-2) === 255 && bytes.at(-1) === 217)
		return "image/jpeg";
	if (
		starts([82, 73, 70, 70]) &&
		String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" &&
		["VP8 ", "VP8L", "VP8X"].includes(
			String.fromCharCode(...bytes.slice(12, 16)),
		)
	)
		return "image/webp";
	return null;
}

export function decodeStoryImage(ctx, base64) {
	if (typeof base64 !== "string" || base64.length > (photoLimit * 4) / 3)
		ctx.fail(413, "每张照片最多 768 KiB。");
	let bytes;
	try {
		bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
	} catch {
		ctx.fail(400, "照片数据无效。");
	}
	const mime = photoType(bytes);
	if (!mime || bytes.length < 24 || bytes.length > photoLimit)
		ctx.fail(415, "请上传 JPEG、PNG 或 WebP 照片。");
	return { mime, bytes };
}

async function attachPhoto(ctx, kind, id) {
	requireAdmin(ctx);
	const data = await ctx.input(Math.ceil((photoLimit * 4) / 3) + 1024);
	const caption = stringField(ctx, data.caption, 100);
	const { mime, bytes } = decodeStoryImage(ctx, data.base64);
	record(ctx, id, kind);
	if (
		first(
			ctx.sql,
			"SELECT count(*) AS n FROM story_photos WHERE recordId=?",
			id,
		).n >= 9
	)
		ctx.fail(409, "每条记录最多保存九张照片。");
	if (
		first(ctx.sql, "SELECT size AS n FROM story_album_size WHERE id=1").n +
			bytes.length >
		80 * 1024 * 1024
	)
		ctx.fail(409, "相册空间已满，请先移除旧照片。");
	return ctx.json(
		first(
			ctx.sql,
			"INSERT INTO story_photos(recordId,mime,size,caption,data) VALUES (?,?,?,?,?) RETURNING id",
			id,
			mime,
			bytes.length,
			caption,
			bytes.buffer,
		),
		201,
	);
}

function photo(ctx, kind, id, photoId) {
	const row = record(ctx, id, kind);
	if (ctx.method === "DELETE") {
		requireAdmin(ctx);
		if (
			!first(
				ctx.sql,
				"DELETE FROM story_photos WHERE id=? AND recordId=? RETURNING id",
				photoId,
				id,
			)
		)
			ctx.fail(404, "照片不存在。");
		return ctx.json({ ok: true });
	}
	if (!canRead(ctx, row)) ctx.fail(404, "照片不存在。");
	const item = first(
		ctx.sql,
		"SELECT mime,data FROM story_photos WHERE id=? AND recordId=?",
		photoId,
		id,
	);
	if (!item) ctx.fail(404, "照片不存在。");
	return new Response(item.data, {
		headers: {
			"Content-Type": item.mime,
			"Cache-Control": "private, no-store",
			"X-Content-Type-Options": "nosniff",
			"Cross-Origin-Resource-Policy": "same-origin",
			"Content-Security-Policy": "default-src 'none'; sandbox",
		},
	});
}

function noteAccess(ctx, recordId, write = false) {
	if (!recordId) return;
	const row = record(ctx, recordId, "memories");
	if (!canRead(ctx, row)) ctx.fail(404, "没有找到这条记录。");
	if (write && !row.commentsOpen) ctx.fail(403, "这条回忆已关闭评论。");
}

function notes(ctx, recordId) {
	noteAccess(ctx, recordId);
	return ctx.json(
		page(
			ctx,
			`SELECT n.id,n.parentId,n.name,n.body,n.owner,n.created,p.name AS replyTo
		FROM story_notes n LEFT JOIN story_notes p ON p.id=n.parentId
		WHERE n.recordId IS ? AND n.approved=1 AND (n.parentId IS NULL OR p.approved=1) ORDER BY n.id DESC`,
			recordId,
		),
	);
}

async function addNote(ctx, recordId) {
	const data = await ctx.input(10000);
	noteAccess(ctx, recordId, true);
	const name = ctx.admin ? "站长" : stringField(ctx, data.name, 40, true);
	const body = stringField(ctx, data.body, 2000, true);
	const parentId = data.parentId ?? null;
	if (parentId !== null) {
		if (
			!Number.isSafeInteger(parentId) ||
			!first(
				ctx.sql,
				"SELECT id FROM story_notes WHERE id=? AND recordId IS ? AND parentId IS NULL AND approved=1",
				parentId,
				recordId,
			)
		)
			ctx.fail(400, "请回复同一记录中已公开的主留言。");
	}
	if (!ctx.admin) {
		consume(ctx.sql, "story-notes:" + ctx.clientKey, 4, 600000);
		consume(ctx.sql, "story-notes-global", 200, 3600000);
	}
	ctx.sql.exec(
		"INSERT INTO story_notes(recordId,parentId,name,body,approved,owner,created) VALUES (?,?,?,?,?,?,?)",
		recordId,
		parentId,
		name,
		body,
		ctx.admin ? 1 : 0,
		ctx.admin ? 1 : 0,
		new Date().toISOString(),
	);
	if (!ctx.admin) ctx.activity?.({ notice: true });
	return ctx.json({ approved: !!ctx.admin }, 201);
}

async function moderate(ctx, id) {
	requireAdmin(ctx);
	if (!id && ctx.method === "GET")
		return ctx.json(
			page(
				ctx,
				`SELECT n.*,r.title AS recordTitle,p.name AS replyTo FROM story_notes n
		LEFT JOIN story_records r ON r.id=n.recordId LEFT JOIN story_notes p ON p.id=n.parentId ORDER BY n.approved,n.id DESC`,
			),
		);
	if (id && ctx.method === "PATCH") {
		const data = await ctx.input(10000);
		if (typeof data.approved !== "boolean") ctx.fail(400, "请选择审核状态。");
		const prev = first(ctx.sql, "SELECT * FROM story_notes WHERE id=?", id);
		if (!prev) ctx.fail(404, "留言不存在。");
		const body = stringField(ctx, data.body ?? prev.body, 2000, true);
		ctx.sql.exec(
			"UPDATE story_notes SET approved=?,body=? WHERE id=?",
			data.approved ? 1 : 0,
			body,
			id,
		);
		return ctx.json({ ok: true });
	}
	if (id && ctx.method === "DELETE") {
		if (!first(ctx.sql, "SELECT 1 FROM story_notes WHERE id=?", id))
			ctx.fail(404, "留言不存在。");
		ctx.sql.exec("DELETE FROM story_notes WHERE id=? OR parentId=?", id, id);
		return ctx.json({ ok: true });
	}
	return null;
}

export async function handleContent(ctx) {
	const { path, method } = ctx;
	const mod = /^\/moderation(?:\/([1-9]\d{0,12}))?$/.exec(path);
	if (mod) return moderate(ctx, Number(mod[1]) || 0);
	if (path === "/messages") {
		if (method === "GET") return notes(ctx, null);
		if (method === "POST") return addNote(ctx, null);
	}
	const match =
		/^\/(memories|anniversaries)(?:\/([1-9]\d{0,12})(?:\/(unlock|photos|comments)(?:\/([1-9]\d{0,12}))?)?)?$/.exec(
			path,
		);
	if (!match) return null;
	const [, kind, rawId, action, rawPhotoId] = match;
	const id = Number(rawId),
		photoId = Number(rawPhotoId);
	if (!id && method === "GET") return listRecords(ctx, kind);
	if (!id && method === "POST") return saveRecord(ctx, kind);
	if (id && !action) {
		if (method === "GET") return ctx.json(detail(ctx, record(ctx, id, kind)));
		if (method === "PUT") return saveRecord(ctx, kind, id);
		if (method === "DELETE") return deleteRecord(ctx, record(ctx, id, kind));
	}
	if (action === "photos") {
		if (!photoId && method === "POST") return attachPhoto(ctx, kind, id);
		if (photoId && ["GET", "DELETE"].includes(method))
			return photo(ctx, kind, id, photoId);
	}
	if (kind === "memories" && !photoId) {
		if (action === "unlock" && method === "POST") return unlock(ctx, id);
		if (action === "comments" && method === "GET") return notes(ctx, id);
		if (action === "comments" && method === "POST") return addNote(ctx, id);
	}
	return null;
}
