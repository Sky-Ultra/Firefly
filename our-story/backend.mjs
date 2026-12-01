import { DurableObject } from "cloudflare:workers";
import {
	initSecurity,
	json,
	fail,
	readJson,
	digest,
	getSession,
	authRoute,
} from "./security.mjs";
import { initHearts, heartRoute } from "./hearts.mjs";
import { initContent, handleContent } from "./content.mjs";
import { initPersonal, handlePersonal } from "./personal.mjs";
import {
	initIntegrations,
	handleIntegrations,
	queueActivity,
	processActivity,
} from "./integrations.mjs";

import { initReminders } from "./reminders.mjs";
import { StoryBudget } from "./budget.mjs";
export class OurStoryBackend extends DurableObject {
	constructor(ctx, env) {
		super(ctx, env);
		this.storage = ctx.storage;
		this.sql = ctx.storage.sql;
		// Run schema creation and seed inserts once per schema version, across object evictions.
		const sql = this.sql;
		sql.exec(
			"CREATE TABLE IF NOT EXISTS story_schema(id INTEGER PRIMARY KEY,version INTEGER NOT NULL)",
		);
		if (
			(sql.exec("SELECT version FROM story_schema WHERE id=1").toArray()[0]
				?.version ?? 0) < 2
		) {
			this.storage.transactionSync(() => {
				for (const init of [
					initSecurity,
					initHearts,
					initContent,
					initPersonal,
					initIntegrations,
					initReminders,
				])
					init(sql);
				sql.exec("INSERT OR REPLACE INTO story_schema VALUES(1,2)");
			});
		}
		this.budget = new StoryBudget(this.sql);
		this.pepper = this.sql
			.exec("SELECT pepper FROM story_secrets WHERE id=1")
			.one().pepper;
		this.cleanedDay = -1;
	}
	async alarm() {
		await processActivity(this.storage, this.env);
	}
	async fetch(request) {
		try {
			const url = new URL(request.url),
				path = url.pathname.slice("/api/story".length);
			const method = request.method,
				sql = this.sql;
			if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method))
				fail(405, "请求方式有误。");
			const isRead = method === "GET";
			if (
				!isRead &&
				(request.headers.get("Origin") !== url.origin ||
					request.headers.get("Sec-Fetch-Site") === "cross-site")
			)
				fail(403, "请从本站操作。");
			const ip =
				request.headers.get("CF-Connecting-IP") ||
				(["localhost", "127.0.0.1"].includes(url.hostname) ? "local" : null);
			if (!ip && !isRead) fail(503, "暂时无法确认请求，请稍后重试。");
			const session = await getSession(sql, request);
			this.budget.admit({ admin: !!session, method, path });
			if (path === "/budget" && method === "GET") {
				if (!session) fail(401, "请先登录。");
				return json({
					...this.budget.snapshot(),
					databaseBytes: sql.databaseSize,
					photoBytes: sql
						.exec("SELECT size FROM story_album_size WHERE id=1")
						.one().size,
					photoLimitBytes: 80 * 1024 * 1024,
				});
			}
			if (path === "/overview" && method === "GET") {
				return json({
					memories: sql
						.exec(
							"SELECT id,title,day,substr(CASE WHEN summary='' THEN body ELSE summary END,1,110) AS summary FROM story_records WHERE kind='memories' AND visibility='public' ORDER BY day DESC,id DESC LIMIT 3",
						)
						.toArray(),
					wishes: sql
						.exec(
							"SELECT id,title,substr(description,1,110) AS summary FROM ps_wishes WHERE visible=1 AND state='listed' AND deadline>? ORDER BY id DESC LIMIT 3",
							Date.now(),
						)
						.toArray(),
				});
			}
			// No raw IP or browser string is persisted. Changing UA does not reset login limits.
			const clientKey = await digest(this.pepper + "\n" + (ip || "unknown"));
			const now = Date.now(),
				day = Math.floor((now + 8 * 3600000) / 86400000);
			if (!isRead && this.cleanedDay !== day) {
				sql.exec("DELETE FROM story_sessions WHERE expires<=?", now);
				sql.exec("DELETE FROM story_limits WHERE expires<=?", now);
				sql.exec("DELETE FROM story_heart_batches WHERE day<?", day - 2);
				sql.exec("DELETE FROM story_heart_days WHERE day<?", day - 2);
				sql.exec("DELETE FROM story_heart_stats WHERE day<?", day - 2);
				this.cleanedDay = day;
			}
			const ctx = {
				path,
				method,
				request,
				sql,
				storage: this.storage,
				env: this.env,
				session,
				activity: (event) =>
					this.ctx.waitUntil(queueActivity(this.storage, event)),
				admin: !!session,
				clientKey,
				json,
				input: (max) => readJson(request, max),
				fail,
			};
			for (const route of [
				authRoute,
				heartRoute,
				handleContent,
				handlePersonal,
				handleIntegrations,
			]) {
				const response = await route(ctx);
				if (response) return response;
			}
			return json({ error: "找不到这个页面。" }, 404);
		} catch (error) {
			if (error.quota)
				return json(
					{
						error: error.message,
						quota: true,
						bucket: error.bucket,
						retryAfter: error.retryAfter,
					},
					429,
					{ "Retry-After": String(error.retryAfter) },
				);
			const known =
				Number.isInteger(error.status) &&
				error.status >= 400 &&
				error.status <= 599;
			if (!known) console.error("OurStory request failed", error.name);
			return json(
				{ error: known ? error.message : "暂时无法完成操作，请稍后重试。" },
				known ? error.status : 500,
			);
		}
	}
}
