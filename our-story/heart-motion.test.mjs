import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { Window } from "happy-dom";

const script = readFileSync(
	new URL("../public/our-story/heart-motion.js", import.meta.url),
	"utf8",
);

function cover(t, reduce = false) {
	t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
	const window = new Window({ url: "https://example.test/our-story/" });
	t.after(() => window.happyDOM.close());
	const { document } = window;
	document.body.innerHTML = `<svg class="story-light">
		<g class="story-sky-heart"></g><g data-story-wish="2"></g>
		<g data-story-wish="5"></g><g data-story-wish="20"></g></svg>
		<story-heart><div class="story-couple">
		<button class="story-heart-button"></button><small data-story-combo></small>
		<div class="story-flights"><span><svg></svg><svg></svg></span></div>
		<select data-story-heart-role><option value="shared">祝福</option></select>
		</div></story-heart>`;
	const button = document.querySelector("button");
	button.getClientRects = () => [{}];
	let sent = 0;
	document.querySelector("story-heart").addEventListener("click", () => sent++);
	runInNewContext(script, {
		window,
		document,
		setTimeout,
		clearTimeout,
		navigator: window.navigator,
		performance: { now: Date.now },
		innerHeight: 800,
		innerWidth: 390,
		matchMedia: (query) => ({
			matches: reduce && query.includes("reduced-motion"),
			addEventListener() {},
		}),
	});
	return {
		window,
		button,
		sent: () => sent,
		badge: document.querySelector("small"),
		count: (selector) => document.querySelectorAll(selector).length,
		pointer: (type, x = 0) =>
			button.dispatchEvent(
				new window.PointerEvent(type, {
					pointerId: 1,
					isPrimary: true,
					clientX: x,
					button: 0,
				}),
			),
	};
}

test("the sky fills in stages, reuses the trail and fades only after the last tap", (t) => {
	const { button, count, badge, sent } = cover(t);
	button.click();
	assert.equal(count(".is-drawing"), 1);
	assert.equal(count(".is-lit"), 0);
	for (let tap = 2; tap <= 20; tap++) {
		t.mock.timers.tick(190);
		button.click();
		assert.equal(count(".is-lit"), tap < 5 ? 1 : tap < 20 ? 2 : 3);
		assert.equal(count(".is-flying"), 1);
	}
	assert.equal(sent(), 20);
	assert.equal(badge.textContent, "祝福 × 20");
	assert.equal(count(".is-nested"), 1);
	t.mock.timers.tick(1801);
	assert.equal(count(".is-releasing"), 1);
	button.click();
	t.mock.timers.tick(600);
	assert.equal(count(".is-drawing"), 1);
	assert.equal(count(".is-lit,.is-releasing,.is-nested"), 0);
	t.mock.timers.tick(500);
	assert.equal(count(".is-releasing"), 1);
	t.mock.timers.tick(580);
	assert.equal(count(".is-drawing"), 0);
	assert.equal(badge.textContent, "");
});

test("dragging off or releasing after a hold cannot send an extra tap", (t) => {
	const { window, button, pointer, sent } = cover(t);
	for (const x of [0, 90]) {
		pointer("pointerdown");
		t.mock.timers.tick(440);
		const taps = sent();
		assert.ok(taps > 0);
		assert.ok(button.classList.contains("is-holding"));
		if (x) pointer("pointermove", x);
		else pointer("pointerup");
		t.mock.timers.tick(830);
		assert.ok(!button.classList.contains("is-holding"));
		button.dispatchEvent(
			new window.MouseEvent("click", { bubbles: true, detail: 1 }),
		);
		assert.equal(sent(), taps);
	}
});

test("only a confirmed daily limit celebrates and a route change dismisses it", (t) => {
	const { window, button, count, badge } = cover(t);
	for (let tap = 0; tap < 99; tap++) button.click();
	assert.equal(count(".heart-celebration"), 0);
	for (let i = 0; i < 2; i++)
		window.dispatchEvent(
			new window.CustomEvent("story-heart-limit", {
				detail: { role: "shared" },
			}),
		);
	assert.equal(count(".heart-celebration"), 1);
	window.dispatchEvent(new window.Event("hashchange"));
	assert.equal(count(".heart-celebration,.is-drawing,.is-flying,.is-lit"), 0);
	assert.equal(badge.textContent, "");
});

test("reduced motion keeps the combo readable without drawing or flying hearts", (t) => {
	const { button, window, count, badge, sent } = cover(t, true);
	button.click();
	button.click();
	window.dispatchEvent(
		new window.CustomEvent("story-heart-limit", { detail: { role: "shared" } }),
	);
	assert.equal(count(".is-drawing,.is-flying,.is-lit,.heart-celebration"), 0);
	assert.equal(badge.textContent, "祝福 × 2");
	assert.equal(sent(), 2);
});
