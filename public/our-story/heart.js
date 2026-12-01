const widgets = new Set();
let lastAttempt = 0,
	retries = 0;
let poll,
	sendTimer,
	inFlight,
	sending = false,
	queued = 0,
	batch = null,
	lastRead = 0,
	last = null,
	retryDelay = 1200;
const bus =
	typeof BroadcastChannel === "function"
		? new BroadcastChannel("our-story-hearts")
		: null;
const isStory = location.pathname.startsWith("/our-story/");
const cacheKey = "firefly:our-story:hearts:v1";
const pauses = new Map();
const authBus =
	typeof BroadcastChannel === "function"
		? new BroadcastChannel("our-story-session")
		: null;
let activeUntil = Date.now() + 15 * 60000;
// A rejected request identifies its lane. Allow a fresh document to establish
// its actual role without doing an extra session lookup from the blog sidebar.
let lane,
	sessionRevision = 0;
function roleChanged(admin) {
	sessionRevision++;
	lane = typeof admin === "boolean" ? (admin ? "admin" : "visitor") : undefined;
}
authBus?.addEventListener("message", (event) => roleChanged(event.data?.admin));
window.addEventListener("story-session-change", (event) =>
	roleChanged(event.detail?.admin),
);
try {
	const snapshot = JSON.parse(localStorage.getItem(cacheKey) || "null");
	if (
		snapshot &&
		Number.isSafeInteger(snapshot.data?.total) &&
		snapshot.data.total >= 500
	) {
		last = snapshot.data;
		lastRead = snapshot.at;
	}
} catch {}
function remember(data) {
	const at = Date.now();
	paint(data);
	try {
		localStorage.setItem(cacheKey, JSON.stringify({ at, data }));
	} catch {}
}
function backoff(data, revision) {
	if (data?.quota !== true || !Number.isFinite(data.retryAfter)) return;
	const match = /^(visitor|admin)(Requests|Mutations)$/.exec(data.bucket);
	if (!match) return;
	if (revision === sessionRevision) lane = match[1];
	const until =
		Date.now() + Math.max(1, Math.min(86400, data.retryAfter)) * 1000;
	pauses.set(data.bucket, until);
	try {
		sessionStorage.setItem("our-story:until:" + data.bucket, String(until));
	} catch {}
}
function paused(write) {
	if (!lane) return false;
	const groups = write ? ["Requests", "Mutations"] : ["Requests"];
	return groups.some((group) => {
		const key = lane + group;
		let until = pauses.get(key) || 0;
		try {
			until = Math.max(
				until,
				Number(sessionStorage.getItem("our-story:until:" + key)) || 0,
			);
		} catch {}
		return Date.now() < until;
	});
}
const visible = () =>
	!document.hidden && Array.from(widgets).some((w) => w.isVisible);
const status = (msg) =>
	widgets.forEach((w) => {
		const p = w.querySelector("[data-story-heart-status]");
		if (p) p.textContent = msg;
	});
function paint(data) {
	if (
		!Number.isSafeInteger(data?.total) ||
		data.total < 500 ||
		data.total < (last?.total ?? 0)
	)
		return;
	last = data;
	for (const w of widgets)
		for (const key of ["count", "today", "people", "owner"]) {
			const el = w.querySelector("[data-story-heart-" + key + "]");
			const v =
				data[
					{
						count: "total",
						today: "today",
						people: "people",
						owner: "ownerTaps",
					}[key]
				];
			if (el && Number.isSafeInteger(v)) el.textContent = String(v);
		}
}
bus?.addEventListener("message", (e) => {
	lastRead = Date.now();
	paint(e.data);
});
async function read(force = false) {
	if (
		!visible() ||
		paused(false) ||
		(!force && Date.now() - lastRead < (isStory ? 300000 : 1800000)) ||
		inFlight ||
		Date.now() - lastAttempt < (force ? 8000 : 30000)
	)
		return;
	lastAttempt = Date.now();
	const revision = sessionRevision;
	inFlight = fetch("/api/story/heart", {
		cache: "no-store",
		credentials: "same-origin",
	})
		.then(async (r) => {
			const data = await r.json();
			if (!r.ok) {
				backoff(data, revision);
				throw Error();
			}
			lastRead = Date.now();
			remember(data);
		})
		.catch(() => {
			if (!last) status("暂时无法同步心动数");
		})
		.finally(() => {
			inFlight = null;
		});
	return inFlight;
}
function stopPoll() {
	clearInterval(poll);
	poll = undefined;
}
function startPoll() {
	if (poll !== undefined || !isStory || Date.now() >= activeUntil || !visible())
		return;
	poll = setInterval(() => {
		if (Date.now() < activeUntil && visible()) read();
		else stopPoll();
	}, 300000);
}
function wake() {
	activeUntil = Date.now() + 15 * 60000;
	startPoll();
}
function schedule() {
	if (!visible()) {
		stopPoll();
		return;
	}
	read();
	startPoll();
}
async function flush() {
	if (sending || !navigator.onLine || (!queued && !batch)) return;
	if (paused(true)) {
		batch = null;
		queued = 0;
		status("今天的互动额度已用完，将在北京时间 08:00 恢复。");
		return;
	}
	if (!batch) {
		const count = Math.min(queued, 20);
		queued -= count;
		batch = { id: crypto.randomUUID(), at: Date.now(), count };
	}
	sending = true;
	const revision = sessionRevision;
	try {
		const res = await fetch("/api/story/heart", {
			method: "POST",
			credentials: "same-origin",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(batch),
			keepalive: true,
		});
		if (!res.ok && res.status >= 500) throw Error();
		const data = await res.json();
		if (!res.ok) {
			backoff(data, revision);
			status(data.error || "暂时无法送达。");
			batch = null;
			queued = 0;
			return;
		}
		lastRead = Date.now();
		remember(data);
		bus?.postMessage(data);
		status(
			data.accepted < batch.count ? "今天的 99 颗心意都已送达。" : "心意已送达",
		);
		batch = null;
		retryDelay = 1200;
		retries = 0;
	} catch {
		retries++;
		status("等待网络恢复后同步");
		retryDelay = Math.min(retryDelay * 2, 60000);
	} finally {
		sending = false;
		if ((batch || queued) && retries < 3 && !document.hidden) {
			clearTimeout(sendTimer);
			sendTimer = setTimeout(
				() => {
					sendTimer = null;
					flush();
				},
				batch ? retryDelay : 180,
			);
		}
	}
}
function flourish(w, button) {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches || !button.animate)
		return;
	const layer = w.querySelector("[data-story-particles]") || button;
	button.animate(
		[
			{ scale: "1" },
			{ scale: ".84", offset: 0.28 },
			{ scale: "1.2", offset: 0.62 },
			{ scale: "1" },
		],
		{ duration: 390, easing: "ease-out" },
	);
	const colors = ["#ff649b", "#eb417d", "#ffb1ca", "#ffcf71"];
	for (let i = 0; i < 8; i++) {
		while (layer.querySelectorAll("[data-story-spark]").length >= 40)
			layer.querySelector("[data-story-spark]")?.remove();
		const spark = document.createElement("i");
		spark.dataset.storySpark = "";
		spark.setAttribute("aria-hidden", "true");
		spark.textContent = i % 4 === 0 ? "✦" : "♥";
		const a = (i / 8) * Math.PI * 2 + Math.random() * 0.5,
			radius = 22 + Math.random() * 34;
		spark.style.cssText =
			"position:absolute;left:50%;top:50%;pointer-events:none;z-index:4;font-style:normal;line-height:1;color:" +
			colors[i % 4] +
			";font-size:" +
			(9 + Math.random() * 7) +
			"px";
		layer.append(spark);
		const x = Math.cos(a) * radius,
			y = Math.sin(a) * radius - 16;
		const animation = spark.animate(
			[
				{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
				{ opacity: 1, offset: 0.18 },
				{
					transform:
						"translate(calc(-50% + " +
						x +
						"px),calc(-50% + " +
						y +
						"px)) rotate(" +
						Math.round(x) +
						"deg) scale(.6)",
					opacity: 0,
				},
			],
			{
				duration: 650 + Math.random() * 390,
				easing: "cubic-bezier(.2,.7,.25,1)",
			},
		);
		animation.onfinish = animation.oncancel = () => spark.remove();
	}
}
class StoryHeart extends HTMLElement {
	onTap = (e) => {
		if (e.target.closest?.("[data-story-heart-sync]")) {
			wake();
			read(true);
			return;
		}
		const button = e.target.closest?.("[data-story-heart-button]");
		if (!button || !this.contains(button)) return;
		retries = 0;
		flourish(this, button);
		wake();
		if (paused(true)) {
			status("今天的互动额度已用完，将在北京时间 08:00 恢复。");
			return;
		}
		if (queued < 99) {
			queued++;
			status(navigator.onLine ? "正在送出心意…" : "等待网络恢复后同步");
		}
		if (!sendTimer || queued >= 20) {
			clearTimeout(sendTimer);
			sendTimer = setTimeout(
				() => {
					sendTimer = null;
					flush();
				},
				queued >= 20 ? 0 : 420,
			);
		}
	};
	connectedCallback() {
		if (widgets.has(this)) return;
		widgets.add(this);
		if (last) paint(last);
		this.addEventListener("click", this.onTap);
		if (typeof IntersectionObserver === "function") {
			this.io = new IntersectionObserver((entries) => {
				this.isVisible = entries[0].isIntersecting;
				schedule();
			});
			this.io.observe(this);
		} else {
			this.isVisible = true;
			schedule();
		}
	}
	disconnectedCallback() {
		this.io?.disconnect();
		widgets.delete(this);
		this.removeEventListener("click", this.onTap);
		schedule();
	}
}
if (!customElements.get("story-heart"))
	customElements.define("story-heart", StoryHeart);
document.addEventListener("visibilitychange", () => {
	if (document.hidden && queued) flush();
	if (!document.hidden) {
		activeUntil = Date.now() + 15 * 60000;
		retries = 0;
		flush();
	}
	schedule();
});
window.addEventListener("online", () => {
	retries = 0;
	flush();
	schedule();
});
window.addEventListener("pageshow", (event) => {
	if (event.persisted) roleChanged(undefined);
	schedule();
});
if (isStory) {
	document.addEventListener("pointerdown", wake, { passive: true });
	document.addEventListener("keydown", wake);
	window.addEventListener("scroll", wake, { passive: true });
}
