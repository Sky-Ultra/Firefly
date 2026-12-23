/* CC Our Story heart gestures and milestone celebration (MIT). */
const button = document.querySelector(".story-heart-button");
const widget = button.closest("story-heart");
const badge = widget.querySelector("[data-story-combo]");
const rolePicker = widget.querySelector("[data-story-heart-role]");
const skyHeart = document.querySelector(".story-sky-heart");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const couple = widget.querySelector(".story-couple");
const wishes = document.querySelectorAll("[data-story-wish]");
const flights = [...couple.querySelectorAll(".story-flights span")];
const forced = matchMedia("(forced-colors: active)");
let timer;
let fade;
let cleanup;
let held = false;
let pointer;
let combo = 0;
let previous = Number.NEGATIVE_INFINITY;
let lastFlight = Number.NEGATIVE_INFINITY;

function clearDrawing() {
	skyHeart?.ownerSVGElement.classList.remove("is-releasing");
	skyHeart?.classList.remove("is-drawing", "is-nested");
	couple.classList.remove("is-close");
	for (const wish of wishes) wish.classList.remove("is-lit");
	badge.textContent = "";
}

function stop() {
	clearTimeout(timer);
	button.classList.remove("is-holding");
	pointer = undefined;
}

function reset() {
	stop();
	clearTimeout(fade);
	clearTimeout(cleanup);
	clearDrawing();
	for (const pair of flights) pair.classList.remove("is-flying");
	document.querySelector(".heart-celebration")?.remove();
	badge.classList.remove("is-counting");
	combo = 0;
	previous = lastFlight = Number.NEGATIVE_INFINITY;
}

// A pair is reusable once both hearts have reached their respective portraits.
for (const pair of flights) {
	const release = (event) => {
		if (event.target === pair.lastElementChild)
			pair.classList.remove("is-flying");
	};
	pair.addEventListener("animationend", release);
	pair.addEventListener("animationcancel", release);
}

function echoHeart(now) {
	if (reduced.matches || forced.matches || document.hidden) return;
	skyHeart?.ownerSVGElement.classList.remove("is-releasing");
	skyHeart?.classList.add("is-drawing");
	skyHeart?.classList.toggle("is-nested", combo >= 20);
	for (const wish of wishes)
		wish.classList.toggle("is-lit", combo >= Number(wish.dataset.storyWish));
	couple.classList.add("is-close");
	// A long press can send a tap every 72ms. Keep the two curved paths legible.
	if (now - lastFlight < 175) return;
	const pair = flights.find((p) => !p.classList.contains("is-flying"));
	if (!pair) return;
	pair.classList.add("is-flying");
	lastFlight = now;
}

function repeat() {
	if (
		pointer === undefined ||
		document.hidden ||
		!navigator.onLine ||
		!button.getClientRects().length
	)
		return;
	// Programmatic clicks clear :active even while the finger is still down.
	if (!held) button.classList.add("is-holding");
	held = true;
	button.click();
	if (combo < 99 && pointer !== undefined) {
		const progress = Math.min(Math.max(combo - 1, 0), 24) / 24;
		timer = setTimeout(
			repeat,
			Math.round(230 - 158 * (1 - (1 - progress) ** 1.65)),
		);
	}
}
button.addEventListener("pointerdown", (event) => {
	if (event.button !== 0 || !event.isPrimary) return;
	stop();
	held = false;
	pointer = event.pointerId;
	button.setPointerCapture?.(pointer);
	timer = setTimeout(repeat, 430);
});
button.addEventListener("pointermove", (event) => {
	if (event.pointerId !== pointer) return;
	const { left, right, top, bottom } = button.getBoundingClientRect();
	const margin = event.pointerType === "touch" ? 16 : 6;
	if (
		event.clientX < left - margin ||
		event.clientX > right + margin ||
		event.clientY < top - margin ||
		event.clientY > bottom + margin
	) {
		// Captured pointers still deliver a click on release outside the button.
		held = true;
		stop();
	}
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
	button.addEventListener(event, (e) => {
		if (e.pointerId === pointer) stop();
	});
button.addEventListener("contextmenu", (event) => event.preventDefault());
window.addEventListener("blur", stop);
window.addEventListener("offline", stop);
window.addEventListener("hashchange", reset);
window.addEventListener("pagehide", reset);
window.addEventListener("story-heart-stop", reset);
window.addEventListener("story-session-change", reset);
rolePicker.addEventListener("change", reset);
document.addEventListener("visibilitychange", reset);
reduced.addEventListener("change", reset);
forced.addEventListener("change", reset);
button.addEventListener("click", (event) => {
	if (held && event.detail > 0) {
		held = false;
		event.stopImmediatePropagation();
		return;
	}
	const now = performance.now();
	combo = now - previous < 900 ? combo + 1 : 1;
	previous = now;
	clearTimeout(fade);
	clearTimeout(cleanup);
	echoHeart(now);
	const role = rolePicker.value === "shared" ? "祝福" : "想你";
	badge.textContent = combo > 1 ? role + " × " + combo : "";
	badge.classList.toggle("is-counting", combo > 1);
	fade = setTimeout(
		() => {
			skyHeart?.ownerSVGElement.classList.add("is-releasing");
			couple.classList.remove("is-close");
			badge.classList.remove("is-counting");
			// Let the current sway finish fading before removing its keyframes.
			cleanup = setTimeout(clearDrawing, reduced.matches ? 0 : 580);
		},
		combo >= 20 ? 1800 : 1100,
	);
});
window.addEventListener("story-heart-limit", ({ detail: { role } }) => {
	stop();
	if (
		reduced.matches ||
		forced.matches ||
		document.hidden ||
		!button.getClientRects().length ||
		document.querySelector(".heart-celebration")
	)
		return;
	const layer = document.createElement("div");
	layer.className = "heart-celebration";
	layer.setAttribute("aria-hidden", "true");
	const colors = ["#f57b9a", "#f6b45c", "#ff9a9d", "#fff0bc"];
	// Two small hearts bloom first, then a larger one in the middle.
	const bursts = [
		[21, 42, 0.78],
		[78, 46, 0.85],
		[50, 30, 1],
	];
	for (const [burst, [left, top, scale]] of bursts.entries()) {
		const radius =
			(Math.min(innerWidth * 0.18, innerHeight * 0.16, 128) * scale) / 16;
		const count = burst === 2 ? 30 : 22;
		for (let i = 0; i < count; i++) {
			const a = (Math.PI * 2 * i) / count;
			const x = 16 * Math.sin(a) ** 3;
			const y =
				5 * Math.cos(2 * a) +
				2 * Math.cos(3 * a) +
				Math.cos(4 * a) -
				13 * Math.cos(a);
			const particle = document.createElement("span");
			particle.className = "celebration-particle";
			particle.textContent = i % 3 === 1 ? "✦" : "♥";
			particle.style.left = left + "%";
			particle.style.top = top + "%";
			for (const [key, value] of Object.entries({
				x: x * radius + "px",
				y: y * radius + "px",
				rotate: x * 1.4 + "deg",
				delay: burst * 0.25 + "s",
				size: (i % 3 === 1 ? 9 : 13) * scale + "px",
				color: colors[(i + burst) % colors.length],
			}))
				particle.style.setProperty("--particle-" + key, value);
			layer.append(particle);
		}
	}

	const banner = document.createElement("div");
	banner.className = "celebration-banner";
	banner.textContent =
		role === "shared"
			? "99 份祝福 · 愿你们长长久久"
			: "99 次心动 · 爱你长长久久";
	layer.appendChild(banner);
	document.body.appendChild(layer);
	setTimeout(() => layer.remove(), 3800);
});
