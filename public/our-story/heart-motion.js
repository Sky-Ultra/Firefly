/* CC Our Story heart gestures and milestone celebration (MIT). */
const button = document.querySelector(".story-heart-button");
const widget = button.closest("story-heart");
const badge = widget.querySelector("[data-story-combo]");
const rolePicker = widget.querySelector("[data-story-heart-role]");
const skyHeart = document.querySelector(".story-sky-heart");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const avatars = widget.querySelectorAll(".story-avatar");
const clearDrawing = () => skyHeart?.classList.remove("is-drawing");
skyHeart?.addEventListener("animationend", (event) => {
	if (event.target === skyHeart) clearDrawing();
});
window.addEventListener("hashchange", clearDrawing);
reduced.addEventListener("change", clearDrawing);

function echoHeart() {
	if (reduced.matches || document.hidden || !button.animate) return;
	// One response per gesture, even when holding the heart sends many taps.
	avatars.forEach((avatar, i) => {
		avatar.animate(
			[
				{ translate: "0px" },
				{ translate: (i ? -3 : 3) + "px -1px", offset: 0.4 },
				{ translate: "0px" },
			],
			{ duration: 430, delay: 90, easing: "ease-in-out" },
		);
	});
	if (skyHeart?.getClientRects().length) skyHeart.classList.add("is-drawing");
}
let timer;
let clearBadge;
let held = false;
let combo = 0;
let previous = Number.NEGATIVE_INFINITY;
function stop() {
	clearTimeout(timer);
}
function repeat() {
	if (document.hidden || !navigator.onLine || !button.getClientRects().length)
		return;
	held = true;
	button.click();
	if (combo < 99) {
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
	button.setPointerCapture?.(event.pointerId);
	timer = setTimeout(repeat, 430);
});
button.addEventListener("pointerup", stop);
button.addEventListener("pointercancel", stop);
button.addEventListener("lostpointercapture", stop);
button.addEventListener("contextmenu", (event) => event.preventDefault());
window.addEventListener("blur", stop);
window.addEventListener("hashchange", stop);
window.addEventListener("story-heart-stop", stop);
document.addEventListener("visibilitychange", stop);
button.addEventListener("click", (event) => {
	if (held && event.detail > 0) {
		held = false;
		event.stopImmediatePropagation();
		return;
	}
	const now = performance.now();
	combo = now - previous < 900 ? combo + 1 : 1;
	previous = now;
	if (combo === 1 && (event.detail > 0 || held)) echoHeart();
	const role = rolePicker.value === "shared" ? "祝福" : "想你";
	badge.textContent = combo > 1 ? role + "连击 ×" + combo : "";
	clearTimeout(clearBadge);
	clearBadge = setTimeout(() => {
		badge.textContent = "";
	}, 1250);
});
window.addEventListener("story-heart-limit", ({ detail: { role } }) => {
	stop();
	if (reduced.matches || document.querySelector(".heart-celebration")) return;
	const layer = document.createElement("div");
	layer.className = "heart-celebration";
	layer.setAttribute("aria-hidden", "true");
	const colors = ["#ef91a8", "#f5bf75", "#d7b3ff", "#ffffff", "#f7dbe3"];
	const origins = [
		[23, 33],
		[50, 24],
		[77, 35],
		[35, 67],
		[68, 66],
	];
	origins.forEach((origin, burst) => {
		for (let index = 0; index < 15; index++) {
			const angle = (Math.PI * 2 * index) / 15 + Math.random() * 0.2;
			const distance = 70 + Math.random() * 105;
			const particle = document.createElement("span");
			particle.className = "celebration-particle";
			particle.textContent = index % 4 === 0 ? "♥" : "✦";
			particle.style.left = origin[0] + "%";
			particle.style.top = origin[1] + "%";
			particle.style.setProperty(
				"--particle-x",
				(Math.cos(angle) * distance).toFixed(1) + "px",
			);
			particle.style.setProperty(
				"--particle-y",
				(Math.sin(angle) * distance).toFixed(1) + "px",
			);
			particle.style.setProperty(
				"--particle-rotate",
				(Math.random() * 360 - 180).toFixed(0) + "deg",
			);
			particle.style.setProperty(
				"--particle-delay",
				(burst * 0.13 + Math.random() * 0.12).toFixed(2) + "s",
			);
			particle.style.setProperty(
				"--particle-size",
				(8 + Math.random() * 9).toFixed(0) + "px",
			);
			particle.style.setProperty(
				"--particle-color",
				colors[(index + burst) % colors.length],
			);
			layer.appendChild(particle);
		}
	});

	const banner = document.createElement("div");
	banner.className = "celebration-banner";
	banner.innerHTML =
		role === "shared"
			? "99 份祝福 · 愿你们长长久久<small>BEST WISHES FOR YOU</small>"
			: "99 次心动 · 爱你长长久久<small>LOVE WITHOUT END</small>";
	layer.appendChild(banner);
	document.body.appendChild(layer);
	setTimeout(() => layer.remove(), 3800);
});
