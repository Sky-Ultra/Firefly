const root = document.documentElement;
const darkPreference = matchMedia("(prefers-color-scheme: dark)");
const toggle = document.querySelector("[data-theme-toggle]");
const modes = ["system", "light", "dark"];
const modesZh = { system: "跟随系统", light: "浅色", dark: "深色" };
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let dissolve;
let nextPainting;
function preparePainting() {
	if (navigator.connection?.saveData) return;
	const file = root.dataset.theme === "dark" ? "day" : "night";
	const url = "/our-story/art/" + file + ".webp";
	if (nextPainting?.getAttribute("src") === url) return;
	nextPainting = new Image();
	nextPainting.src = url;
}
toggle.addEventListener("pointerenter", preparePainting);
toggle.addEventListener("focus", preparePainting);
function updateTheme(mode, animate = false) {
	root.dataset.mode = modes.includes(mode) ? mode : "system";
	const theme =
		root.dataset.mode === "system"
			? darkPreference.matches
				? "dark"
				: "light"
			: root.dataset.mode;
	const next = modes[(modes.indexOf(root.dataset.mode) + 1) % modes.length];
	toggle.title = toggle.ariaLabel =
		"当前配色为" + modesZh[root.dataset.mode] + "，点击切换至" + modesZh[next];
	// A second click should take over immediately, even during a pending paint.
	dissolve?.skipTransition();
	dissolve = undefined;
	if (
		!animate ||
		lessMotion.matches ||
		theme === root.dataset.theme ||
		!document.startViewTransition
	) {
		root.dataset.theme = theme;
		return;
	}
	const change = document.startViewTransition(() => {
		if (dissolve === change) root.dataset.theme = theme;
	});
	dissolve = change;
	change.finished.then(() => {
		if (dissolve === change) dissolve = undefined;
	});
}
toggle.addEventListener("click", (event) => {
	const mode = modes[(modes.indexOf(root.dataset.mode) + 1) % modes.length];
	updateTheme(mode, event.detail > 0);
	try {
		localStorage.setItem("our-story:theme", mode);
	} catch {}
});
darkPreference.addEventListener("change", () => updateTheme(root.dataset.mode));
window.addEventListener("storage", (event) => {
	if (event.key === "theme" || event.key === "our-story:theme") {
		updateTheme(
			localStorage.getItem("our-story:theme") || localStorage.getItem("theme"),
		);
	}
	if (event.key === "hue")
		root.style.setProperty(
			"--story-hue",
			String(Number(event.newValue ?? root.dataset.hue)),
		);
});
updateTheme(root.dataset.mode);

// Match the sidebar's calendar units when the owner resumes the relationship timer.
function addMonths(date, months) {
	const result = new Date(date);
	result.setDate(1);
	result.setMonth(result.getMonth() + months);
	const end = new Date(result.getFullYear(), result.getMonth() + 1, 0);
	result.setDate(Math.min(date.getDate(), end.getDate()));
	return result;
}
function calendarDuration(start, now) {
	const parts = {
		years: 0,
		months: 0,
		days: 0,
		hours: 0,
		minutes: 0,
		seconds: 0,
	};
	if (start > now) return parts;
	parts.years = now.getFullYear() - start.getFullYear();
	if (addMonths(start, parts.years * 12) > now) parts.years--;
	let cursor = addMonths(start, parts.years * 12);
	parts.months =
		(now.getFullYear() - cursor.getFullYear()) * 12 +
		now.getMonth() -
		cursor.getMonth();
	if (addMonths(cursor, parts.months) > now) parts.months--;
	cursor = addMonths(cursor, parts.months);
	const calendarDay = (date) =>
		Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
	parts.days = (calendarDay(now) - calendarDay(cursor)) / 86400000;
	cursor.setDate(cursor.getDate() + parts.days);
	if (cursor > now) {
		parts.days--;
		cursor.setDate(cursor.getDate() - 1);
	}
	const remaining = Math.floor((now - cursor) / 1000);
	parts.hours = Math.floor(remaining / 3600);
	parts.minutes = Math.floor((remaining % 3600) / 60);
	parts.seconds = remaining % 60;
	return parts;
}
const clock = document.querySelector("[data-story-start]");
if (clock && clock.dataset.frozen !== "true") {
	const start = new Date(clock.dataset.storyStart);
	const fields = Array.from(clock.querySelectorAll("[data-unit]"));
	const tick = () => {
		const parts = calendarDuration(start, new Date());
		for (const field of fields) {
			const unit = field.dataset.unit;
			field.textContent = Number.isNaN(start.valueOf())
				? "—"
				: String(parts[unit]).padStart(unit === "seconds" ? 2 : 1, "0");
		}
	};
	tick();
	setInterval(() => {
		if (!document.hidden && !clock.closest("[hidden]")) tick();
	}, 1000);
}

const adminPage = document.body.dataset.storyPage === "admin";
const home = document.querySelector("[data-story-home]");
const dashboard = document.querySelector("[data-admin-home]");
const workspace = document.querySelector("[data-story-workspace]");
const title = workspace.querySelector("h1");
const art = workspace.querySelector("[data-chapter-art]");
const back = workspace.querySelector(".story-back");
function setView(view) {
	document.body.dataset.view = view;
	const illustrated = [
		"memories",
		"anniversaries",
		"messages",
		"shop",
		"affinity",
		"cycles",
	].includes(view);
	art.hidden = !illustrated;
	if (illustrated) art.src = "/our-story/art/" + view + ".webp";
	const toAdmin = adminPage && view !== "login";
	back.href = toAdmin ? "/our-story/admin/" : "/our-story/";
	back.querySelector("span").textContent = toAdmin ? "管理首页" : "故事首页";
}
const host = workspace.querySelector("[data-story-panel]");
const sessionLoading = document.querySelector("[data-session-loading]");
const titles = {
	memories: "点点滴滴",
	anniversaries: "纪念日",
	messages: "留言信箱",
	shop: "心意商城",
	affinity: "心有灵犀",
	cycles: "花信如期",
	"manage-content": "内容管理",
	integrations: "通知与集成",
	password: "修改密码",
};
const privateSections = new Set([
	"affinity",
	"cycles",
	"manage-content",
	"integrations",
	"password",
]);
let generation = 0;
let sessionRequest;
let sessionExpiry = 0;
let knownAdmin;
const cooldowns = new Map();
const sessionTtl = 4 * 60_000;
const sessionChanges =
	typeof BroadcastChannel === "function"
		? new BroadcastChannel("our-story-session")
		: null;

function clearSession() {
	sessionRequest = undefined;
	sessionExpiry = 0;
	knownAdmin = undefined;
}
function authChanged(result) {
	clearSession();
	if (typeof result?.admin === "boolean") {
		knownAdmin = result.admin;
		sessionRequest = Promise.resolve(result);
		sessionExpiry = Date.now() + sessionTtl;
	}
	window.dispatchEvent(
		new CustomEvent("story-session-change", {
			detail: { admin: result?.admin },
		}),
	);
	sessionChanges?.postMessage({ admin: result?.admin });
}
function getSession() {
	if (sessionRequest && sessionExpiry > Date.now()) return sessionRequest;
	const pending = api("/session")
		.catch((error) => {
			// Anonymous session reads and login attempts have separate server budgets.
			if (error.status === 429) return { admin: false };
			if (sessionRequest === pending) clearSession();
			throw error;
		})
		.then((session) => {
			if (sessionRequest === pending) knownAdmin = !!session.admin;
			return session;
		});
	sessionRequest = pending;
	sessionExpiry = Date.now() + sessionTtl;
	return pending;
}
sessionChanges?.addEventListener("message", () => {
	clearSession();
	if (adminPage) renderRoute();
});

async function api(path, options = {}) {
	const { body, headers, ...rest } = options;
	const mutation = !["GET", "HEAD"].includes(
		(options.method || "GET").toUpperCase(),
	);
	const bucketBase = knownAdmin === true ? "admin" : "visitor";
	const buckets =
		mutation && path === "/login"
			? ["authRequests"]
			: knownAdmin === undefined ||
					(path === "/session" && sessionExpiry <= Date.now())
				? []
				: [
						bucketBase + "Requests",
						...(mutation ? [bucketBase + "Mutations"] : []),
					];
	for (const bucket of buckets) {
		let until = cooldowns.get(bucket) || 0;
		try {
			until = Math.max(
				until,
				Number(sessionStorage.getItem("our-story:until:" + bucket)) || 0,
			);
		} catch {}
		if (until > Date.now())
			throw Object.assign(
				new Error("这项每日额度已用完，请在 UTC 零点后再试。"),
				{ status: 429 },
			);
	}
	const requestHeaders = new Headers(headers);
	const request = {
		...rest,
		headers: requestHeaders,
		credentials: "same-origin",
		cache: "no-store",
	};
	if (body !== undefined) {
		requestHeaders.set("Content-Type", "application/json");
		request.body = JSON.stringify(body);
	}
	const url = "/api/story" + path;
	let result = await fetch(url, request);
	// Some edge failures arrive as Cloudflare's HTML 1101 page before the API can reply.
	if (
		!mutation &&
		(path === "/integrations" || path === "/budget") &&
		result.status === 500 &&
		result.headers.get("content-type")?.includes("text/html") &&
		/\b1101\b/.test(
			await result
				.clone()
				.text()
				.catch(() => ""),
		)
	) {
		await new Promise((resolve) =>
			setTimeout(resolve, 350 + Math.random() * 250),
		);
		result = await fetch(url, request);
	}
	const data = await result.json().catch(() => null);
	if (!result.ok) {
		if (result.status === 401) clearSession();
		if (
			result.status === 429 &&
			data?.quota === true &&
			Number.isFinite(data.retryAfter) &&
			[
				"authRequests",
				"visitorRequests",
				"visitorMutations",
				"adminRequests",
				"adminMutations",
			].includes(data.bucket)
		) {
			const until =
				Date.now() + Math.min(86400, Math.max(0, data.retryAfter)) * 1000;
			cooldowns.set(data.bucket, until);
			try {
				sessionStorage.setItem("our-story:until:" + data.bucket, String(until));
			} catch {}
		}
		const error = new Error(
			typeof data?.error === "string"
				? data.error
				: "请求失败（" + result.status + "）",
		);
		error.status = result.status;
		throw error;
	}
	if (data === null && result.status !== 204)
		throw new Error("服务暂时无法返回数据");
	return data;
}
function node(tag, text) {
	const el = document.createElement(tag);
	if (text !== undefined) el.textContent = text;
	return el;
}
let overviewRequested = false;
async function showRecent() {
	if (overviewRequested) return;
	overviewRequested = true;
	const overview = await api("/overview").catch(() => null);
	if (!overview) {
		overviewRequested = false;
		return;
	}
	for (const group of home.querySelectorAll("[data-recent]")) {
		const items = overview[group.dataset.recent];
		if (!Array.isArray(items)) continue;
		const memory = group.dataset.recent === "memories";
		const list = group.querySelector("[data-recent-list]");
		for (const item of items.slice(0, 3)) {
			if (!item?.title || !Number.isSafeInteger(item.id)) continue;
			const link = node("a");
			link.href = (memory ? "#memories/" : "#shop/") + item.id;
			const cover = node("span");
			cover.className = "story-recent-cover";
			cover.dataset.kind = memory ? "memory" : "wish";
			cover.setAttribute("aria-hidden", "true");
			if (Number.isSafeInteger(item.cover)) {
				const img = node("img");
				img.alt = "";
				img.loading = "lazy";
				img.decoding = "async";
				img.src = memory
					? "/api/story/memories/" + item.id + "/photos/" + item.cover
					: "/api/story/shop/" + item.id + "/cover";
				img.addEventListener("error", () => img.remove(), { once: true });
				cover.append(img);
			}
			link.append(cover);
			if (item.day) {
				const date = node("time", item.day);
				date.dateTime = item.day;
				link.append(date);
			}
			link.append(node("h3", item.title));
			if (item.summary) link.append(node("p", item.summary));
			const row = node("li");
			row.append(link);
			list.append(row);
		}
		group.hidden = !list.childElementCount;
	}
}
function feedback(panel, message, retry) {
	const line = node("p", message);
	line.setAttribute("role", "status");
	panel.replaceChildren(line);
	if (retry) {
		const again = node("button", "重试");
		again.type = "button";
		again.addEventListener("click", retry);
		panel.append(again);
	}
}
function authForm(panel, section, current) {
	const passwordChange = section === "password";
	setView(section);
	const fields = passwordChange
		? [
				["currentPassword", "当前密码", "password", "current-password"],
				["newPassword", "新密码", "password", "new-password"],
			]
		: [
				["username", "用户名", "text", "username"],
				["password", "密码", "password", "current-password"],
			];
	const form = node("form");
	form.className = "story-form-card";
	for (const [name, description, type, autocomplete] of fields) {
		const label = node("label", description);
		const input = node("input");
		Object.assign(input, { name, type, autocomplete, required: true });
		label.append(input);
		form.append(label);
	}
	const submit = node("button", passwordChange ? "保存新密码" : "登录");
	submit.type = "submit";
	const status = node("p");
	status.setAttribute("role", "status");
	form.append(submit, status);
	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		if (submit.disabled) return;
		submit.disabled = true;
		status.textContent = passwordChange ? "正在保存…" : "正在登录…";
		try {
			const result = await api(passwordChange ? "/password" : "/login", {
				method: "POST",
				body: Object.fromEntries(new FormData(form)),
			});
			authChanged(result);
			form.reset();
			if (!current()) return;
			if (passwordChange) {
				title.textContent = "管理登录";
				document.title = "管理登录 · Our Story";
				authForm(panel, "login", current);
				panel.querySelector("[role=status]").textContent =
					"密码已更新。请使用新密码重新登录。";
				panel.querySelector("input")?.focus();
			} else {
				await renderRoute(true);
			}
		} catch (err) {
			status.textContent = err.message || "连接失败，请重试。";
		} finally {
			submit.disabled = false;
		}
	});
	panel.replaceChildren(form);
}

// Keep just the route, page number and position. Never retain a private record or its markup.
let readingSpot;
if (!adminPage) {
	document.addEventListener("click", (event) => {
		if (
			event.defaultPrevented ||
			event.button ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.altKey
		)
			return;
		const link = event.target.closest?.(
			'a[href^="#memories/"], a[href^="#shop/"]',
		);
		if (!link) return;
		const card = link.closest(".sc-card, .ps-card, [data-recent] li");
		if (!card) return;
		readingSpot = {
			from: location.hash,
			to: link.hash,
			page: Number(card.parentElement.dataset.listPage) || 1,
			top: card.getBoundingClientRect().top,
		};
	});
}
function resumeReading(spot) {
	const link = [...document.querySelectorAll("main a")].find(
		(el) => el.hash === spot.to && el.getClientRects().length,
	);
	if (!link) return;
	const card = link.closest(".sc-card, .ps-card, [data-recent] li") || link;
	link.focus({ preventScroll: true });
	window.scrollBy({
		top: card.getBoundingClientRect().top - spot.top,
		behavior: "instant",
	});
}

async function renderRoute(focus = false, spot = undefined) {
	const version = ++generation;
	const current = () => version === generation;
	const hash = location.hash.slice(1);
	const detail = !adminPage && /^(memories|shop)\/([1-9]\d{0,12})$/.exec(hash);
	const section = detail ? detail[1] : Object.hasOwn(titles, hash) ? hash : "";
	if (!adminPage && privateSections.has(section)) {
		location.replace("/our-story/admin/#" + section);
		return;
	}
	setView(section || (adminPage ? "dashboard" : "home"));
	if (home) home.hidden = !!section;
	if (dashboard) dashboard.hidden = true;
	if (sessionLoading) sessionLoading.hidden = true;
	workspace.hidden = !adminPage && !section;
	for (const link of document.querySelectorAll("[data-story-nav]")) {
		if (
			link.pathname === location.pathname &&
			link.dataset.storyNav === (section || "home")
		)
			link.setAttribute("aria-current", "page");
		else link.removeAttribute("aria-current");
	}
	const panel = node("div");
	host.replaceChildren(panel);
	if (!adminPage && !section) {
		showRecent();
		document.title = "我们的小宇宙 · Our Story";
		if (spot) resumeReading(spot);
		else if (focus && !hash) {
			document.querySelector("#story-main").focus({ preventScroll: true });
			window.scrollTo({ top: 0, behavior: "instant" });
		}
		return;
	}
	title.textContent = titles[section] || "故事管理";
	document.title = title.textContent + " · Our Story";
	feedback(panel, "正在载入…");
	if (focus && !spot) {
		title.focus({ preventScroll: true });
		window.scrollTo({ top: 0, behavior: "instant" });
	}
	try {
		const session = adminPage
			? await getSession()
			: await getSession().catch(() => ({ admin: false }));
		if (!current()) return;
		if (adminPage && !session.admin) {
			title.textContent = "管理登录";
			document.title = "管理登录 · Our Story";
			authForm(panel, "login", current);
			return;
		}
		if (adminPage && !section) {
			workspace.hidden = true;
			dashboard.hidden = false;
			dashboard.querySelector("[data-identity]").textContent = session.username
				? "当前账号 · " + session.username
				: "已登录";
			if (focus) dashboard.querySelector("h1").focus({ preventScroll: true });
			return;
		}
		const refresh = () => current() && renderRoute();
		const id = detail ? Number(detail[2]) : undefined;
		const ctx = {
			api,
			admin: !!session.admin,
			refresh,
			returnPage: spot?.page,
			memoryId: section === "memories" ? id : undefined,
			wishId: section === "shop" ? id : undefined,
		};
		if (section === "password") return authForm(panel, "password", current);
		if (
			["memories", "anniversaries", "messages", "manage-content"].includes(
				section,
			)
		) {
			const { renderContent } = await import("./content.js");
			if (current()) await renderContent(panel, section, ctx);
		} else if (section === "integrations") {
			const { renderIntegrations } = await import("./integrations.js");
			if (current()) await renderIntegrations(panel, section, ctx);
		} else {
			const { renderPersonal } = await import("./personal.js");
			if (current()) await renderPersonal(panel, section, ctx);
		}
		if (current() && spot) resumeReading(spot);
	} catch (err) {
		if (current())
			feedback(panel, err.message || "连接失败，请重试。", () => renderRoute());
	}
}
dashboard
	?.querySelector("[data-logout]")
	.addEventListener("click", async (event) => {
		const button = event.currentTarget;
		button.disabled = true;
		try {
			authChanged(await api("/logout", { method: "POST", body: {} }));
			await renderRoute(true);
		} catch (err) {
			dashboard.querySelector("[data-identity]").textContent =
				err.message || "退出失败，请重试。";
		} finally {
			button.disabled = false;
		}
	});
window.addEventListener("hashchange", (event) => {
	if (location.hash === "#story-main") return;
	const spot =
		readingSpot &&
		event.oldURL &&
		readingSpot.to === new URL(event.oldURL).hash &&
		readingSpot.from === location.hash
			? readingSpot
			: undefined;
	if (readingSpot?.to !== location.hash) readingSpot = undefined;
	renderRoute(true, spot);
});
window.addEventListener("pageshow", (event) => {
	if (event.persisted) {
		clearSession();
		renderRoute();
	}
});
renderRoute();
