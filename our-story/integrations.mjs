import { dailyReminders } from "./reminders.mjs";
import { consume, fail, json } from "./security.mjs";
import { mailAddress, sendMail, smtpHosts } from "./mail.mjs";
import { get, one, save } from "./preferences.mjs";
import {
	atmosphereState,
	configureGroup,
	deleteMember,
	generateDraft,
	initAtmosphere,
	nextAiDue,
	queueMemory,
	runDueMembers,
	saveMember,
	saveConfiguredMember,
	writeAiNote,
} from "./atmosphere.mjs";
const bytesToUrl = (a) =>
	btoa(String.fromCharCode(...new Uint8Array(a)))
		.replace(/=/g, "")
		.replace(/\+/g, "-")
		.replace(/\//g, "_");
const encode = (s) => bytesToUrl(new TextEncoder().encode(s));
export function initIntegrations(sql) {
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_preferences(key TEXT PRIMARY KEY,value TEXT NOT NULL)",
	);
	sql.exec(
		"CREATE TABLE IF NOT EXISTS story_push(endpoint TEXT PRIMARY KEY,created INTEGER NOT NULL)",
	);
	initAtmosphere(sql);
}
async function vapid(sql) {
	let v = get(sql, "vapid");
	if (v) return v;
	const pair = await crypto.subtle.generateKey(
		{ name: "ECDSA", namedCurve: "P-256" },
		true,
		["sign", "verify"],
	);
	const candidate = {
		privateKey: await crypto.subtle.exportKey("jwk", pair.privateKey),
		publicKey: bytesToUrl(await crypto.subtle.exportKey("raw", pair.publicKey)),
	};
	v = get(sql, "vapid", candidate);
	save(sql, "vapid", v);
	return v;
}
const pushUrl = (endpoint) => {
	try {
		const u = new URL(endpoint);
		return (
			typeof endpoint === "string" &&
			endpoint.length <= 2000 &&
			u.protocol === "https:" &&
			!u.username &&
			!u.password &&
			!u.port &&
			(u.hostname === "fcm.googleapis.com" ||
				u.hostname === "updates.push.services.mozilla.com" ||
				u.hostname.endsWith(".push.apple.com") ||
				u.hostname === "web.push.apple.com" ||
				u.hostname.endsWith(".notify.windows.com"))
		);
	} catch {
		return false;
	}
};
async function notifyPush(sql, endpoint) {
	if (!pushUrl(endpoint)) throw Error("invalid push endpoint");
	const v = await vapid(sql),
		aud = new URL(endpoint).origin;
	const prefix =
		encode(JSON.stringify({ typ: "JWT", alg: "ES256" })) +
		"." +
		encode(
			JSON.stringify({
				aud,
				exp: Math.floor(Date.now() / 1000) + 3600,
				sub: "https://xiaoxiaoboluo.cn/our-story/",
			}),
		);
	const key = await crypto.subtle.importKey(
		"jwk",
		v.privateKey,
		{ name: "ECDSA", namedCurve: "P-256" },
		false,
		["sign"],
	);
	const signature = bytesToUrl(
		await crypto.subtle.sign(
			{ name: "ECDSA", hash: "SHA-256" },
			key,
			new TextEncoder().encode(prefix),
		),
	);
	const result = await fetch(endpoint, {
		method: "POST",
		redirect: "error",
		headers: {
			TTL: "3600",
			Urgency: "low",
			Authorization:
				"vapid t=" + prefix + "." + signature + ", k=" + v.publicKey,
		},
		signal: AbortSignal.timeout(8000),
	});
	if ([404, 410].includes(result.status)) {
		sql.exec("DELETE FROM story_push WHERE endpoint=?", endpoint);
		return;
	}
	if (!result.ok) throw Error("push rejected");
}
const validChannels = (sql) => ({
	push: !!one(sql, "SELECT 1 FROM story_push LIMIT 1"),
	mail: !!get(sql, "mail")?.enabled,
});
async function deliver(sql, channels = validChannels(sql)) {
	const jobs = [];
	if (channels.push)
		for (const { endpoint } of sql.exec(
			"SELECT endpoint FROM story_push LIMIT 8",
		))
			jobs.push(notifyPush(sql, endpoint));
	if (channels.mail) jobs.push(sendMail(get(sql, "mail")));
	const results = await Promise.allSettled(jobs);
	return {
		sent: results.filter((r) => r.status === "fulfilled").length,
		failed: results.filter((r) => r.status === "rejected").length,
	};
}
const dayMs = 86400000;
const stamp = (now) => Math.floor((now + 8 * 3600000) / dayMs);
async function nextAlarm(storage) {
	const current = await storage.getAlarm();
	const sql = storage.sql,
		now = Date.now();
	const channels = validChannels(sql),
		prefs = get(sql, "reminders", {});
	const desired = [];
	const aiDue = nextAiDue(sql);
	if (aiDue !== undefined) desired.push(aiDue);
	if (get(sql, "pendingNotice")) desired.push(get(sql, "batchDue", now));
	if ((channels.push || channels.mail) && (prefs.anniversary || prefs.cycle)) {
		let next = stamp(now) * dayMs + 3600000; // 09:00 Asia/Shanghai
		if (next <= now || get(sql, "lastReminderDay") === stamp(now))
			next += dayMs;
		desired.push(next);
	}
	if (desired.length) {
		const next = Math.max(now + 1000, Math.min(...desired));
		if (current !== next) await storage.setAlarm(next);
	} else if (current !== null) await storage.deleteAlarm();
}
export async function queueActivity(
	storage,
	{ notice = false, memoryId = null } = {},
) {
	const sql = storage.sql;
	if (notice) {
		const channels = validChannels(sql);
		if (channels.push || channels.mail) {
			save(sql, "pendingNotice", true);
			if (!get(sql, "batchDue")) save(sql, "batchDue", Date.now() + 15 * 60000);
		}
	}
	if (memoryId) queueMemory(sql, memoryId);
	if (get(sql, "pendingNotice") || nextAiDue(sql) !== undefined)
		await nextAlarm(storage);
}
export async function processActivity(storage, env) {
	const sql = storage.sql,
		now = Date.now(),
		result = { at: now },
		topics = get(sql, "reminders", {});
	const channels = validChannels(sql);
	if (
		(channels.push || channels.mail) &&
		(topics.anniversary || topics.cycle) &&
		now >= stamp(now) * dayMs + 3600000 &&
		get(sql, "lastReminderDay") !== stamp(now)
	) {
		const due = dailyReminders(sql, now);
		save(sql, "lastReminderDay", stamp(now));
		if ((due.anniversary && topics.anniversary) || (due.cycle && topics.cycle))
			save(sql, "pendingNotice", true);
	}
	if (get(sql, "pendingNotice") && now >= get(sql, "batchDue", now)) {
		save(sql, "batchDue", null);
		save(sql, "pendingNotice", false);
		result.delivery = await deliver(sql);
	}
	const ai = await runDueMembers(storage, env, now);
	if (ai) result.ai = ai;
	save(sql, "lastRun", result);
	await nextAlarm(storage);
}
export async function handleIntegrations({
	path,
	method,
	sql,
	admin,
	input,
	env,
	storage,
}) {
	if (!path.startsWith("/integrations")) return null;
	if (!admin) fail(401, "请先登录。");
	const mail = get(sql, "mail", {}),
		devices = one(sql, "SELECT count(*) AS n FROM story_push").n;
	if (path === "/integrations" && method === "GET")
		return json({
			devices,
			reminders: get(sql, "reminders", {}),
			mail: {
				from: mail.from ?? "",
				to: mail.to ?? "",
				host: mail.host ?? smtpHosts[0],
				enabled: !!mail.enabled,
				configured: !!mail.secret,
			},
			hosts: smtpHosts,
			ai: !!env.STORY_AI,
			...atmosphereState(sql, env),
			lastRun: get(sql, "lastRun"),
			memories: sql
				.exec(
					"SELECT id,title FROM story_records WHERE kind='memories' AND visibility='public' AND commentsOpen=1 ORDER BY id DESC LIMIT 40",
				)
				.toArray(),
		});
	if (path === "/integrations/key" && method === "GET")
		return json({ key: (await vapid(sql)).publicKey });
	if (method !== "POST") return null;
	const data = await input(6000);
	switch (path) {
		case "/integrations/reminders":
			save(sql, "reminders", {
				anniversary: data.anniversary === true,
				cycle: data.cycle === true,
			});
			await nextAlarm(storage);
			return json({ ok: true });
		case "/integrations/device":
			if (!pushUrl(data.endpoint)) fail(400, "浏览器的推送地址不受支持。");
			if (data.remove) {
				sql.exec("DELETE FROM story_push WHERE endpoint=?", data.endpoint);
				await nextAlarm(storage);
				return json({ ok: true });
			}
			if (
				devices >= 8 &&
				!one(
					sql,
					"SELECT endpoint FROM story_push WHERE endpoint=?",
					data.endpoint,
				)
			)
				fail(409, "最多绑定八台设备。");
			sql.exec(
				"INSERT OR IGNORE INTO story_push VALUES(?,?)",
				data.endpoint,
				Date.now(),
			);
			await nextAlarm(storage);
			return json({ ok: true });
		case "/integrations/mail": {
			if (data.remove) {
				save(sql, "mail", null);
				await nextAlarm(storage);
				return json({ ok: true });
			}
			const secret =
				data.secret ||
				(data.from === mail.from && data.host === mail.host
					? mail.secret
					: null);
			if (
				!mailAddress(data.from) ||
				!mailAddress(data.to) ||
				!smtpHosts.includes(data.host) ||
				typeof secret !== "string" ||
				!secret.length ||
				secret.length > 300
			)
				fail(400, "请核对邮箱和 SMTP 授权码。");
			save(sql, "mail", {
				from: data.from,
				to: data.to,
				host: data.host,
				secret,
				enabled: data.enabled === true,
			});
			await nextAlarm(storage);
			return json({ ok: true });
		}
		case "/integrations/test": {
			consume(sql, "notification-test", 3, 3600000);
			const ch = validChannels(sql);
			if (!ch.push && !ch.mail) fail(400, "请先启用一个通知渠道。");
			const delivery = await deliver(sql, ch);
			if (delivery.failed)
				fail(502, "部分渠道投递失败，请核对邮箱授权码或浏览器权限。");
			return json(delivery);
		}
		case "/integrations/member": {
			const saved = storage.transactionSync(() =>
				saveConfiguredMember(storage, env, data),
			);
			await nextAlarm(storage);
			return json(saved);
		}
		case "/integrations/remove-member":
			storage.transactionSync(() => deleteMember(sql, data));
			await nextAlarm(storage);
			return json({ ok: true });
		case "/integrations/group":
			configureGroup(sql, data.autoAI, data.voices);
			await nextAlarm(storage);
			return json({ ok: true });
		case "/integrations/persona": {
			// Older open admin pages can still rename the original member.
			const first = one(sql, "SELECT * FROM story_ai_members WHERE id=1");
			if (!first) fail(409, "原成员已移除，请刷新页面。");
			saveMember(sql, {
				...first,
				enabled: !!first.enabled,
				name: data.persona,
			});
			configureGroup(sql, data.autoAI === true, get(sql, "aiVoices", 1));
			await nextAlarm(storage);
			return json({ ok: true });
		}
		case "/integrations/draft":
			return json(
				await generateDraft(storage, env, Number(data.id), data.memberId),
			);
		case "/integrations/publish":
			writeAiNote(sql, Number(data.id), data, true);
			return json({ ok: true });
		default:
			return null;
	}
}
