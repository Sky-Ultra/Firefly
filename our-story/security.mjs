// The matching Ed25519 private key stays on the owner's machine.
export const ownerPublicKey =
	"MCowBQYDK2VwAyEAkoCpMmY23TOaqOWKWuIcmJhFJCSaKaZT93b3UKGOplc=";
const encoder = new TextEncoder();
const hex = (data) =>
	Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, "0")).join(
		"",
	);
export const digest = async (data) =>
	hex(await crypto.subtle.digest("SHA-256", encoder.encode(data)));
const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unbase64 = (data) => Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
export const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sessionAge = 7 * 86400;
const cookieName = "__Secure-story_admin";

export function json(value, status = 200, headers = {}) {
	return Response.json(value, {
		status,
		headers: {
			"Cache-Control": "private, no-store",
			"X-Content-Type-Options": "nosniff",
			"Referrer-Policy": "same-origin",
			...headers,
		},
	});
}
export function fail(status, message) {
	throw Object.assign(new Error(message), { status });
}
export async function readJson(request, limit = 32768) {
	if (
		request.headers.get("Content-Type")?.split(";")[0].trim() !==
		"application/json"
	)
		fail(415, "请发送 JSON 数据。");
	if (Number(request.headers.get("Content-Length")) > limit)
		fail(413, "数据太大。");
	const reader = request.body?.getReader();
	if (!reader) fail(400, "缺少数据。");
	let size = 0,
		raw = "";
	const decoder = new TextDecoder("utf-8", { fatal: true });
	try {
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			size += value.byteLength;
			if (size > limit) {
				await reader.cancel();
				fail(413, "数据太大。");
			}
			raw += decoder.decode(value, { stream: true });
		}
		const body = JSON.parse(raw + decoder.decode());
		if (!body || Array.isArray(body) || typeof body !== "object")
			fail(400, "数据格式有误。");
		return body;
	} catch (error) {
		if (error.status) throw error;
		fail(400, "数据格式有误。");
	}
}
export function initSecurity(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_owner (id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_limits (bucket TEXT PRIMARY KEY, uses INTEGER NOT NULL, expires INTEGER NOT NULL)",
	);
	sql.exec(
		"CREATE INDEX IF NOT EXISTS story_limits_expiry ON story_limits(expires)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_secrets (id INTEGER PRIMARY KEY, pepper TEXT NOT NULL)",
	);
	if (!sql.exec("SELECT id FROM story_secrets WHERE id=1").toArray().length)
		sql.exec("INSERT OR IGNORE INTO story_secrets VALUES(1,?)", random());
}
export function consume(sql, key, max, period, now = Date.now()) {
	const window = Math.floor(now / period);
	const expires = (window + 1) * period;
	const row = sql
		.exec(
			"INSERT INTO story_limits VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET uses=CASE WHEN expires<=? THEN 1 ELSE uses+1 END,expires=excluded.expires WHERE expires<=? OR uses<? RETURNING uses",
			key,
			expires,
			now,
			now,
			max,
		)
		.toArray()[0];
	if (!row) fail(429, "操作较频繁，请稍后再试。");
}
export async function passwordVerifier(password, salt) {
	const key = await crypto.subtle.importKey(
		"raw",
		encoder.encode(password),
		"PBKDF2",
		false,
		["deriveBits"],
	);
	return b64(
		await crypto.subtle.deriveBits(
			{
				name: "PBKDF2",
				hash: "SHA-256",
				salt: unbase64(salt),
				iterations: 100000,
			},
			key,
			256,
		),
	);
}
export function equal(a, b) {
	if (a.length !== b.length) return false;
	let d = 0;
	for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return d === 0;
}
export async function getSession(sql, request) {
	const match = (request.headers.get("Cookie") || "").match(
		/(?:^|;\s*)__Secure-story_admin=([0-9a-f]{64})(?:;|$)/,
	);
	if (!match) return null;
	const token = await digest(match[1]);
	return (
		sql
			.exec(
				"SELECT username,token FROM story_sessions JOIN story_owner ON story_owner.id=1 WHERE token=? AND expires>?",
				token,
				Date.now(),
			)
			.toArray()[0] ?? null
	);
}
const sessionCookie = (value, age) =>
	cookieName +
	"=" +
	value +
	"; Max-Age=" +
	age +
	"; Path=/api/story/; HttpOnly; Secure; SameSite=Strict";
async function provision(ctx) {
	const body = await ctx.input();
	const { username, salt, verifier, time, signature } = body;
	if (
		username !== "xiaoxiaoboluo" ||
		typeof salt !== "string" ||
		!/^[A-Za-z0-9+/]{22}==$/.test(salt) ||
		typeof verifier !== "string" ||
		!/^[A-Za-z0-9+/]{43}=$/.test(verifier) ||
		!Number.isSafeInteger(time) ||
		Math.abs(Date.now() - time) > 120000 ||
		typeof signature !== "string" ||
		signature.length !== 88
	)
		fail(403, "授权无效。");
	const key = await crypto.subtle.importKey(
		"spki",
		unbase64(ownerPublicKey),
		{ name: "Ed25519" },
		false,
		["verify"],
	);
	const ok = await crypto.subtle.verify(
		"Ed25519",
		key,
		unbase64(signature),
		encoder.encode(
			JSON.stringify([
				"firefly-our-story-initialize-v1",
				username,
				salt,
				verifier,
				time,
			]),
		),
	);
	if (!ok) fail(403, "授权无效。");
	const created = ctx.sql
		.exec(
			"INSERT OR IGNORE INTO story_owner VALUES(1,?,?,?) RETURNING id",
			username,
			salt,
			verifier,
		)
		.toArray().length;
	return json({ created: !!created }, created ? 201 : 409);
}
export async function authRoute(ctx) {
	const { path, method, sql, session, clientKey, input, storage } = ctx;
	if (path === "/session" && method === "GET")
		return json({ admin: !!session, username: session?.username });
	if (method !== "POST") return null;
	if (path === "/initialize") return provision(ctx);
	if (path === "/login") {
		const { username, password } = await input(1500);
		if (
			typeof username !== "string" ||
			typeof password !== "string" ||
			password.length > 256
		)
			fail(400, "账号或密码格式有误。");
		consume(sql, "login:" + clientKey, 5, 15 * 60000);
		consume(sql, "login:all", 80, 15 * 60000);
		const owner = sql.exec("SELECT * FROM story_owner WHERE id=1").toArray()[0];
		if (
			!owner ||
			!equal(await passwordVerifier(password, owner.salt), owner.verifier) ||
			username !== owner.username
		)
			fail(401, "账号或密码有误。");
		const value = random(),
			hash = await digest(value);
		// A concurrent password change invalidates the login attempt as well.
		const inserted = sql
			.exec(
				"INSERT INTO story_sessions SELECT ?,? FROM story_owner WHERE id=1 AND verifier=? RETURNING token",
				hash,
				Date.now() + sessionAge * 1000,
				owner.verifier,
			)
			.toArray();
		if (!inserted.length) fail(401, "密码已更新，请重新登录。");
		sql.exec("DELETE FROM story_limits WHERE bucket=?", "login:" + clientKey);
		sql.exec("DELETE FROM story_sessions WHERE expires<=?", Date.now());
		return json({ admin: true, username }, 200, {
			"Set-Cookie": sessionCookie(value, sessionAge),
		});
	}
	if (path === "/logout") {
		if (ctx.request.body) await input(1500);
		if (session)
			sql.exec("DELETE FROM story_sessions WHERE token=?", session.token);
		return json({ admin: false }, 200, { "Set-Cookie": sessionCookie("", 0) });
	}
	if (path === "/password") {
		if (!session) fail(401, "请先登录。");
		const { currentPassword, newPassword } = await input(1800);
		if (
			typeof currentPassword !== "string" ||
			currentPassword.length > 256 ||
			typeof newPassword !== "string" ||
			newPassword.length < 8 ||
			newPassword.length > 256
		)
			fail(400, "新密码需要 8 至 256 个字符。");
		consume(sql, "change:" + clientKey, 5, 15 * 60000);
		const owner = sql.exec("SELECT * FROM story_owner WHERE id=1").one();
		if (
			!equal(
				await passwordVerifier(currentPassword, owner.salt),
				owner.verifier,
			)
		)
			fail(403, "当前密码有误。");
		const salt = b64(crypto.getRandomValues(new Uint8Array(16))),
			verifier = await passwordVerifier(newPassword, salt);
		storage.transactionSync(() => {
			if (
				!sql
					.exec(
						"UPDATE story_owner SET salt=?,verifier=? WHERE id=1 AND verifier=? RETURNING id",
						salt,
						verifier,
						owner.verifier,
					)
					.toArray().length
			)
				fail(409, "密码已更新。");
			sql.exec("DELETE FROM story_sessions");
		});
		return json({ admin: false }, 200, { "Set-Cookie": sessionCookie("", 0) });
	}
	return null;
}
