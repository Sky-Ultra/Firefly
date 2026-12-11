import { maintenanceResponse } from "../scripts/maintenance-page.mjs";
import { BOOTSTRAP_PUBLIC_KEY } from "./bootstrap-public-key.mjs";
import {
	ARTICLES,
	cookie,
	DEVICE_COOKIE,
	DEVICE_MS,
	fromB64,
	json,
	quotaPolicyForArticles,
	readBody,
	readCookies,
	SECOND_STEP_ARTICLES,
	SESSION_MS,
	STEP_MS,
	sessionCookie,
	sha256,
	signToken,
	stepCookie,
	validSecondStepRecord,
	verifyToken,
} from "./private-core.mjs";
import { PUBLIC_SITE_ONLINE } from "./site-state.mjs";

async function rpc(env, name, input) {
	if (!env.PRIVATE_ARTICLES) throw Error("backend_unavailable");
	const stub = env.PRIVATE_ARTICLES.get(env.PRIVATE_ARTICLES.idFromName(name));
	const result = await stub.fetch("https://private.internal/", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	const data = await result.json();
	if (!result.ok) throw Error(data.error || "backend_unavailable");
	return data;
}
function combined(states, policy) {
	return {
		remaining: Math.min(...states.map((s) => s.remaining)),
		locked: states.some((s) => s.locked),
		resetAt: Math.max(...states.map((s) => s.resetAt)),
		timezone: "Asia/Shanghai",
		maxFailures: policy.maxFailures,
		resetSchedule: policy.resetSchedule,
	};
}
async function admin(request, env, publicKey) {
	if (request.method !== "POST")
		return json({ error: "method_not_allowed" }, 405);
	try {
		const raw = await readBody(request, 1000000);
		const time = request.headers.get("X-Firefly-Time");
		const nonce = request.headers.get("X-Firefly-Nonce");
		const signature = request.headers.get("X-Firefly-Signature");
		if (
			!time ||
			!nonce ||
			!signature ||
			!/^\d{13}$/.test(time) ||
			Math.abs(Date.now() - Number(time)) > 300000 ||
			!/^[-a-f0-9]{36}$/.test(nonce)
		)
			return json({ error: "forbidden" }, 403);
		const url = new URL(request.url);
		const message = `POST\n${url.pathname}${url.search}\n${time}\n${nonce}\n${await sha256(raw)}`;
		const key = await crypto.subtle.importKey(
			"spki",
			fromB64(publicKey),
			{ name: "Ed25519" },
			false,
			["verify"],
		);
		if (
			!(await crypto.subtle.verify(
				"Ed25519",
				key,
				fromB64(signature),
				new TextEncoder().encode(message),
			))
		)
			return json({ error: "forbidden" }, 403);
		if (!(await rpc(env, "authority", { op: "nonce", nonce })).ok)
			return json({ error: "replayed_request" }, 409);
		const input = JSON.parse(raw);
		if (input.action === "import") {
			if (
				!Array.isArray(input.records) ||
				input.records.length > ARTICLES.length
			)
				return json({ error: "invalid_import" }, 400);
			const results = [];
			for (const item of input.records) {
				if (
					SECOND_STEP_ARTICLES.includes(item.slug) &&
					!validSecondStepRecord(item.record)
				)
					return json({ error: "second_step_required" }, 400);
				if (!ARTICLES.includes(item.slug))
					return json({ error: "unknown_article" }, 400);
				results.push({
					slug: item.slug,
					...(await rpc(env, `content:${item.slug}`, {
						op: "import",
						record: item.record,
					})),
				});
			}
			return json({ ok: true, results });
		}
		if (input.action === "health")
			return json({
				ok: true,
				articles: await Promise.all(
					ARTICLES.map(async (slug) => {
						const { limitGroup, ...info } = await rpc(env, `content:${slug}`, {
							op: "health",
						});
						return { slug, ...info, quotaReady: !!limitGroup };
					}),
				),
			});
		return json({ error: "unknown_action" }, 400);
	} catch {
		return json({ error: "admin_unavailable" }, 503);
	}
}

export async function privateRequest(
	request,
	env,
	{ online = PUBLIC_SITE_ONLINE, adminPublicKey = BOOTSTRAP_PUBLIC_KEY } = {},
) {
	const url = new URL(request.url);
	if (
		url.pathname.startsWith("/api/private/") &&
		url.protocol !== "https:" &&
		!["localhost", "127.0.0.1"].includes(url.hostname)
	)
		return json({ error: "https_required" }, 400);
	if (
		url.pathname.startsWith("/api/private/") &&
		url.protocol !== "https:" &&
		!["localhost", "127.0.0.1"].includes(url.hostname)
	)
		return json({ error: "https_required" }, 400);
	if (url.pathname === "/api/private/_admin")
		return admin(request, env, adminPublicKey);
	if (!online) return maintenanceResponse(request);
	if (!url.pathname.startsWith("/api/private/"))
		return env.ASSETS.fetch(request);
	const match = url.pathname.match(
		/^\/api\/private\/([a-z0-9-]+)\/(status|unlock|content)$/,
	);
	if (!match || !ARTICLES.includes(match[1]))
		return json({ error: "not_found" }, 404);
	const [_, article, action] = match;
	if (
		(action === "unlock" && request.method !== "POST") ||
		(action !== "unlock" && request.method !== "GET")
	)
		return json({ error: "method_not_allowed" }, 405);
	if (
		(request.headers.get("Origin") &&
			request.headers.get("Origin") !== url.origin) ||
		request.headers.get("Sec-Fetch-Site") === "cross-site"
	)
		return json({ error: "forbidden" }, 403);
	const ip = request.headers.get("CF-Connecting-IP");
	if (!ip || !/^[0-9a-fA-F:.]{3,80}$/.test(ip))
		return json({ error: "backend_unavailable" }, 503);
	const cookies = [];
	const now = Date.now();
	try {
		const traffic = await rpc(env, `traffic:${await sha256(ip)}`, {
			op: "traffic",
		});
		if (!traffic.ok)
			return json(
				{ error: "rate_limited", retryAfter: traffic.retryAfter },
				429,
			);
		const registry = await Promise.all(
			ARTICLES.map(async (slug) => ({
				slug,
				...(await rpc(env, `content:${slug}`, { op: "health" })),
			})),
		);
		const health = registry.find((item) => item.slug === article);
		const requiresSecond = SECOND_STEP_ARTICLES.includes(article);
		if (requiresSecond && !health.secondReady)
			return json({ error: "backend_unavailable" }, 503);
		if (!health.ready || !/^[a-f0-9]{64}$/.test(health.limitGroup || ""))
			return json({ error: "backend_unavailable" }, 503);
		const members = registry
			.filter((item) => item.limitGroup === health.limitGroup)
			.map((item) => item.slug);
		const policy = quotaPolicyForArticles(members);
		const secret = (await rpc(env, "authority", { op: "key" })).key;
		const incoming = readCookies(request);
		let device = await verifyToken(
			incoming[DEVICE_COOKIE],
			secret,
			"device",
			now,
		);
		if (!device) {
			device = {
				type: "device",
				device: crypto.randomUUID(),
				exp: now + DEVICE_MS,
			};
			cookies.push(
				cookie(
					DEVICE_COOKIE,
					await signToken(device, secret),
					Math.floor(DEVICE_MS / 1000),
				),
			);
		}
		const candidateStep = requiresSecond
			? await verifyToken(incoming[stepCookie(article)], secret, "step", now)
			: null;
		const challenge =
			candidateStep &&
			candidateStep.article === article &&
			candidateStep.device === device.device &&
			candidateStep.version === health.version
				? candidateStep
				: null;
		const step = challenge ? 2 : 1;
		const access = requiresSecond
			? {
					step,
					steps: 2,
					...(step === 2
						? {
								hint: health.secondHint,
								passwordLength: health.secondPasswordLength,
							}
						: {}),
				}
			: {};
		const identities = [
			{ type: "ip", hash: await sha256(ip) },
			{ type: "device", hash: await sha256(device.device) },
		];
		const names = identities.map(
			({ type, hash }) => `${type}:password:${health.limitGroup}:${hash}`,
		);
		const quotaRpc = (name, input) => {
			const identity = identities[names.indexOf(name)];
			return rpc(env, name, {
				...input,
				quotaPolicy: policy.resetSchedule,
				legacyCounters: members.map(
					(slug) => `${identity.type}:${slug}:${identity.hash}`,
				),
			});
		};
		const summaries = async () =>
			combined(
				await Promise.all(
					names.map((name) => quotaRpc(name, { op: "status" })),
				),
				policy,
			);
		if (action === "status")
			return json(
				{ ok: true, ...access, ...(await summaries()) },
				200,
				cookies,
			);
		if (action === "content") {
			const session = await verifyToken(
				incoming[sessionCookie(article)],
				secret,
				"session",
				now,
			);
			if (
				!session ||
				session.article !== article ||
				session.device !== device.device ||
				session.version !== health.version ||
				(requiresSecond && session.steps !== 2)
			)
				return json({ error: "unauthorized" }, 401, cookies);
			return json(
				await rpc(env, `content:${article}`, {
					op: "content",
					version: session.version,
					steps: session.steps,
				}),
				200,
				cookies,
			);
		}
		if (
			!(request.headers.get("Content-Type") || "").startsWith(
				"application/json",
			)
		)
			return json({ error: "invalid_request" }, 400, cookies);
		let input;
		try {
			input = JSON.parse(await readBody(request));
		} catch {
			return json({ error: "invalid_request" }, 400, cookies);
		}
		if (
			typeof input.password !== "string" ||
			input.password.length < 1 ||
			input.password.length > 256
		)
			return json({ error: "invalid_request" }, 400, cookies);
		if (requiresSecond && (input.step ?? 1) !== step)
			return json(
				{ error: "step_changed", ...access, ...(await summaries()) },
				409,
				cookies,
			);
		const id = crypto.randomUUID();
		const reserved = [];
		try {
			for (const name of names) {
				const permit = await quotaRpc(name, { op: "reserve", id });
				if (!permit.ok) {
					await Promise.all(
						reserved.map((key) =>
							quotaRpc(key, { op: "finish", id, outcome: "error" }),
						),
					);
					return json(
						{
							error: "limited",
							reason: permit.reason,
							...access,
							...(await summaries()),
						},
						429,
						cookies,
					);
				}
				reserved.push(name);
			}
		} catch (failure) {
			await Promise.allSettled(
				reserved.map((key) =>
					quotaRpc(key, { op: "finish", id, outcome: "error" }),
				),
			);
			throw failure;
		}

		let outcome = "error";
		let verified;
		try {
			verified = await rpc(env, `content:${article}`, {
				op: "verify",
				password: input.password,
				step,
			});
			outcome = verified.ok ? "correct" : "incorrect";
		} finally {
			await Promise.all(
				reserved.map((key) => quotaRpc(key, { op: "finish", id, outcome })),
			);
		}
		const state = await summaries();
		if (!verified.ok)
			return json({ error: "incorrect", ...access, ...state }, 401, cookies);
		if (requiresSecond && step === 1) {
			const next = {
				type: "step",
				article,
				device: device.device,
				version: verified.version,
				exp: now + STEP_MS,
			};
			cookies.push(
				cookie(
					stepCookie(article),
					await signToken(next, secret),
					Math.floor(STEP_MS / 1000),
				),
			);
			cookies.push(cookie(sessionCookie(article), "", 0));
			return json(
				{
					ok: true,
					step: 2,
					steps: 2,
					hint: health.secondHint,
					passwordLength: health.secondPasswordLength,
					...state,
				},
				200,
				cookies,
			);
		}
		if (requiresSecond) cookies.push(cookie(stepCookie(article), "", 0));
		const session = {
			type: "session",
			device: device.device,
			article,
			version: verified.version,
			...(requiresSecond ? { steps: 2 } : {}),
			exp: now + SESSION_MS,
		};
		cookies.push(
			cookie(
				sessionCookie(article),
				await signToken(session, secret),
				Math.floor(SESSION_MS / 1000),
			),
		);
		return json(
			{
				ok: true,
				...state,
				...(await rpc(env, `content:${article}`, {
					op: "content",
					version: verified.version,
					steps: requiresSecond ? 2 : undefined,
				})),
			},
			200,
			cookies,
		);
	} catch {
		return json({ error: "backend_unavailable" }, 503, cookies);
	}
}
