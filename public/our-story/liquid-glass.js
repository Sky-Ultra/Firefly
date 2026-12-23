import { drawDom } from "./vendor/liquid-glass/dom-snapshot.js";
import {
	DESIGN_HEIGHT,
	getGlassEngine,
	lerp,
	SPRINGS,
	stepSpring,
} from "./vendor/liquid-glass/engine.js";

const root = document.documentElement;
const ambience = document.querySelector(".story-ambience");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const forced = matchMedia("(forced-colors: active)");
const compact = matchMedia("(max-width: 960px)");
const action = `button:not(.sc-photo-open, .sc-editor-modes button, .sc-tabs button, .ps-calendar button, .story-glass-select button),
	.admin-link, .story-back, .sc-actions > a, .ps-wish-detail > a, .story-recent .story-section-head > a,
	.story-footer > a:last-child, [data-story-panel] details > summary, .story-glass-choice`;
const lens = ".nav-highlight, .story-segment-indicator";
const surfaces = `${action}, ${lens}, .nav-glass, .story-letter, .story-feature,
	.story-recent li > a, .story-admin-grid > a, .story-form-card, .ps-wallet > div, .story-confirm,
	.story-glass-field, .sc-composer > div:has(> .sc-prose), .ps-calendar [aria-current='date']`;
const fields = `:is([data-story-panel], .story-ledger) :is(input, textarea):not([type='hidden'], [type='range'])`;

// Preserve the existing HTML controls. The upstream engine only draws their decorative layer.
const views = new Map();
let engine;
let engineLost = false;
const glassEnabled = () => !reduced.matches && !forced.matches && !engineLost;

function mount(host) {
	if (views.has(host) || !glassEnabled()) return;
	if (engine === undefined) {
		try {
			engine = getGlassEngine();
		} catch {
			engine = null;
		}
	}
	if (!engine) return;
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	const controller = new AbortController();
	const options = { signal: controller.signal };
	const control = host.matches(action);
	const choice = host.classList.contains("story-glass-choice");
	const indicator = host.matches(lens);
	const navigation = host.matches(".nav-glass");
	const pane = host.matches(".story-confirm");
	const tinted = () =>
		indicator ||
		host.matches(
			`[type="submit"], [data-story-glass-primary], .story-glass-choice:has(:checked),
		.story-glass-field:focus-within, .ps-calendar [aria-current='date']`,
		);
	const photoToolbar = host.closest(".sc-lightbox") !== null;
	const overPaper =
		host.closest("[data-story-panel]") && !host.matches(".story-form-card");
	const invalidateBackdrop = () => {
		lastBackdrop = undefined;
		view.dirty = true;
		engine.wake();
	};
	const scale = { x: 1, v: 0 };
	const growX = { x: 0, v: 0 };
	const growY = { x: 0, v: 0 };
	const press = { x: 0, v: 0 };
	let hover = false;
	let pointer = null;
	let keyDown = false;
	let geometry;
	let lastBackdrop;
	const down = () => pointer !== null || keyDown || view.held === true;
	const enabled = () =>
		!host.matches(
			':disabled, [aria-disabled="true"], .story-glass-choice:has(:disabled)',
		);

	function measure() {
		const width = host.offsetWidth;
		const height = host.offsetHeight;
		const style = getComputedStyle(host);
		const dark = root.dataset.theme === "dark" || photoToolbar;
		const round = (value) =>
			value.endsWith("%")
				? (Math.min(width, height) * Number.parseFloat(value)) / 100
				: Number.parseFloat(value) || 0;
		const corners = [
			style.borderTopLeftRadius,
			style.borderTopRightRadius,
			style.borderBottomRightRadius,
			style.borderBottomLeftRadius,
		].map((value) => Math.min(round(value), width / 2, height / 2));
		const resolve = (property) =>
			engine.resolveColor(style.getPropertyValue(property).trim()).slice(0, 3);
		return {
			width,
			height,
			corners,
			dark,
			color: resolve(tinted() ? "--story-glass-active" : "--story-glass-color"),
			surface: resolve(overPaper ? "--surface" : "--hero-bg"),
			border: resolve("--story-glass-rim"),
			borderLeft: host.clientLeft,
			borderTop: host.clientTop,
		};
	}

	const view = {
		canvas,
		ctx,
		visible: true,
		dirty: true,
		button: control,
		choices: false,
		// Pulling is limited to the standalone action controls with room to move.
		pull: host.matches(".theme-toggle, .story-sync, .to-top"),
		grow: 1,
		step(dt, still) {
			if (!control) return false;
			const w = host.offsetWidth;
			const pressed = enabled() && down();
			const over = enabled() && hover;
			const target = still
				? 1
				: Math.min(pressed ? 1.08 : over ? 1.04 : 1, 1 + 12 / Math.max(w, 1));
			const a = stepSpring(scale, target, SPRINGS.press, dt);
			const b = stepSpring(press, pressed && !still ? 1 : 0, SPRINGS.press, dt);
			const c = stepSpring(growX, over && !still ? 1 : 0, SPRINGS.hoverX, dt);
			const d = stepSpring(growY, over && !still ? 1 : 0, SPRINGS.hoverY, dt);
			view.grow = scale.x;
			return a || b || c || d;
		},
		lens(refresh) {
			if (refresh || !geometry) geometry = measure();
			const {
				width,
				height,
				corners,
				color,
				surface,
				border,
				dark,
				borderTop,
				borderLeft,
			} = geometry;
			if (width < 2 || height < 2) return null;
			const box = host.getBoundingClientRect();
			const sx = view.pulled?.sx ?? 1;
			const sy = view.pulled?.sy ?? 1;
			const pad = control && !choice && !compact.matches ? 30 : 10;
			const stretch = control ? (height * 0.08) / scale.x : 0;
			const cx = width / 2 + pad;
			const cy = height / 2 + pad;
			const hx = (width / 2 + stretch * growX.x) * sx;
			const hy = (height / 2 + stretch * growY.x) * sy;
			const w = width + 2 * pad;
			const h = height + 2 * pad;
			const pressed = Math.max(0, Math.min(1, press.x));
			const unit = height / DESIGN_HEIGHT;
			const radius = Math.min(corners[0], width / 2, height / 2);
			const left = box.left + (box.width - width) / 2 - pad;
			const top = box.top + (box.height - height) / 2 - pad;
			const soft = !control && !indicator && !navigation;
			const paint = (back) => {
				// Only the decorative page backdrop is sampled, never photos, text, or form fields.
				const x = Math.round(left);
				const y = Math.round(top);
				const pageY = overPaper ? 0 : Math.round(top + window.scrollY);
				const key = `${document.body.dataset.view}:${x}:${pageY}:${w}:${h}:${innerWidth}:${innerHeight}:${devicePixelRatio}:${color}:${surface}`;
				if (lastBackdrop === key) return false;
				lastBackdrop = key;
				back.fillStyle = `rgb(${surface.map((value) => Math.round(value * 255)).join(" ")})`;
				back.fillRect(0, 0, w, h);
				if (
					ambience &&
					!overPaper &&
					!photoToolbar &&
					pageY < ambience.firstElementChild.offsetHeight
				)
					drawDom(back, ambience, {
						origin: { left: x, top: y },
						skip: (element) => element.classList.contains("story-light"),
						onStale: invalidateBackdrop,
						region: { left: x, top: y, right: x + w, bottom: y + h },
					});
				return true;
			};
			canvas.style.transformOrigin = `${cx}px ${cy}px`;
			canvas.style.scale = sx === 1 && sy === 1 ? "" : `${1 / sx} ${1 / sy}`;
			return {
				left: -pad - borderLeft,
				top: -pad - borderTop,
				width: w,
				height: h,
				unit,
				cx,
				cy,
				hx,
				hy,
				radius,
				corners,
				bodyX: 0,
				bevel: Math.min(
					lerp(DESIGN_HEIGHT * 0.42, 62, pressed),
					(radius / unit) * 1.2,
				),
				shadow: control ? 0.12 * lerp(0.55, 1, pressed) : 0,
				shadowSoftness: 34 * lerp(0.6, 1, pressed),
				shadowOffset: 22 * lerp(0.5, 1, pressed),
				strength: soft ? 0.16 : 0.86,
				color,
				surface,
				border,
				borderAlpha: dark ? (pane ? 0.7 : 0.29) : soft ? 0.24 : 0.49,
				borderWidth: pane ? 0.3 : 0.95,
				edgeClear: 0.2,
				cursorLight: control,
				pointerLight: control || indicator,
				refraction: {
					paint,
					refract: lerp(44, 37, pressed),
					magnify: 0,
					dispersion: soft ? 0 : 0.12,
					blurCenter: 0.35,
					blurEdge: 2.2,
					frost:
						pane || navigation
							? 0.72
							: soft
								? dark
									? 0.8
									: 0.85
								: tinted()
									? 0.74
									: 0.58,
					blur: pane ? 10 : soft ? 3 : 0,
					radial: soft ? 0.065 : undefined,
				},
				tune: soft
					? { bendDepth: 0.7, bendCurve: 12, saturation: 1.5 }
					: undefined,
				screenX: box.left + box.width / 2,
				screenY: box.top + box.height / 2,
				scale: box.width / Math.max(width * sx, 1),
			};
		},
		drawn() {
			if (!host.hasAttribute("data-story-glass-ready"))
				host.dataset.storyGlassReady = "";
		},
		lost() {
			delete host.dataset.storyGlassReady;
			engineLost = true;
		},
	};

	if (control) {
		host.addEventListener(
			"pointerenter",
			(event) => {
				hover = event.pointerType === "mouse";
				engine.wake();
			},
			options,
		);
		host.addEventListener(
			"pointerleave",
			() => {
				hover = false;
				engine.wake();
			},
			options,
		);
		host.addEventListener(
			"pointerdown",
			(event) => {
				if (
					pointer === null &&
					event.isPrimary &&
					event.button === 0 &&
					enabled()
				) {
					pointer = event.pointerId;
					engine.wake();
				}
			},
			options,
		);
		const release = (event) => {
			if (event.pointerId === pointer) {
				pointer = null;
				engine.wake();
			}
		};
		window.addEventListener("pointerup", release, options);
		window.addEventListener("pointercancel", release, options);
		host.addEventListener(
			"keydown",
			(event) => {
				if (event.key === " " || event.key === "Enter") {
					keyDown = true;
					engine.wake();
				}
			},
			options,
		);
		host.addEventListener(
			"keyup",
			() => {
				keyDown = false;
				engine.wake();
			},
			options,
		);
		host.addEventListener(
			"blur",
			() => {
				keyDown = false;
				engine.wake();
			},
			options,
		);
	}
	if (choice || host.classList.contains("story-glass-field")) {
		const refreshField = () => {
			view.dirty = true;
			engine.wake();
		};
		for (const event of ["change", "focusin", "focusout"])
			host.addEventListener(event, refreshField, options);
	}
	canvas.className = "story-glass-canvas";
	canvas.setAttribute("aria-hidden", "true");
	host.dataset.storyGlass = "";
	if (getComputedStyle(host).position === "static")
		host.dataset.storyGlassPosition = "";
	host.prepend(canvas);
	const sizing = new ResizeObserver(() => {
		view.dirty = true;
		engine.wake();
	});
	sizing.observe(host);
	views.set(host, { view, controller, sizing });
	engine.add(view);
}

function unmount(host) {
	const entry = views.get(host);
	if (!entry) return;
	entry.controller.abort();
	entry.sizing.disconnect();
	engine.remove(entry.view);
	entry.view.canvas.remove();
	if (entry.view.button) host.style.removeProperty("scale");
	delete host.dataset.storyGlass;
	delete host.dataset.storyGlassPosition;
	delete host.dataset.storyGlassReady;
	views.delete(host);
}

function repaint() {
	for (const { view } of views.values()) view.repaint = true;
	engine?.wake();
}

function wrapFields(node) {
	const controls = [...node.querySelectorAll(fields)];
	if (node.matches(fields)) controls.push(node);
	for (const field of controls) {
		if (
			field.closest(
				".story-glass-field, .story-glass-choice, .story-field-glass, .sc-markdown, .sc-prose",
			)
		)
			continue;
		const wrap = document.createElement("span");
		wrap.className = field.matches('[type="checkbox"], [type="radio"]')
			? "story-glass-choice"
			: "story-glass-field";
		field.before(wrap);
		wrap.append(field);
		if (field.type === "file") {
			wrap.classList.add("story-glass-upload");
			const caption = document.createElement("span");
			const trigger = document.createElement("span");
			const name = document.createElement("span");
			caption.setAttribute("aria-hidden", "true");
			trigger.textContent = "选择文件";
			caption.append(trigger, name);
			wrap.prepend(caption);
			const showFiles = () => {
				const files = field.files;
				name.textContent =
					files.length > 1
						? `已选择 ${files.length} 个文件`
						: files[0]?.name || "未选择文件";
			};
			field.addEventListener("change", showFiles);
			field.form?.addEventListener("reset", () => queueMicrotask(showFiles));
			showFiles();
		}
	}
}

const inView =
	typeof IntersectionObserver === "function"
		? new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting && entry.target.isConnected)
							mount(entry.target);
						else unmount(entry.target);
					}
				},
				{ rootMargin: "80px" },
			)
		: null;

function watch(node, added) {
	if (!(node instanceof Element)) return;
	if (node.matches(surfaces)) {
		if (added) inView.observe(node);
		else inView.unobserve(node);
	}
	for (const host of node.querySelectorAll(surfaces)) {
		if (added) inView.observe(host);
		else inView.unobserve(host);
	}
}

function start() {
	wrapFields(document.body);
	watch(document.body, true);
}
function reset() {
	if (!glassEnabled()) {
		inView.disconnect();
		for (const host of views.keys()) unmount(host);
	} else start();
}

const segments = ".sc-editor-modes, .sc-tabs";
function moveSegmentFocus(event) {
	if (!(event.target instanceof HTMLButtonElement)) return;
	const group = event.target.parentElement;
	if (!group?.matches(segments)) return;
	if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
	const buttons = [
		...group.querySelectorAll(":scope > button:not([hidden], :disabled)"),
	];
	const direction = getComputedStyle(group).direction === "rtl" ? -1 : 1;
	const index = buttons.indexOf(event.target);
	if (index < 0 || buttons.length < 2) return;
	const next =
		event.key === "Home"
			? 0
			: event.key === "End"
				? buttons.length - 1
				: (index +
						(event.key === "ArrowRight" ? direction : -direction) +
						buttons.length) %
					buttons.length;
	event.preventDefault();
	buttons[next].focus();
}

function placeIndicator(group) {
	const selected = group.querySelector(":scope > button[aria-pressed='true']");
	if (!selected) return;
	if (!group.querySelector(":scope > .story-segment-indicator")) {
		const indicator = document.createElement("span");
		indicator.className = "story-segment-indicator";
		indicator.setAttribute("aria-hidden", "true");
		group.prepend(indicator);
	}
	const rect = selected.getBoundingClientRect();
	const track = group.getBoundingClientRect();
	group.style.setProperty(
		"--segment-x",
		`${rect.left - track.left - group.clientLeft}px`,
	);
	group.style.setProperty(
		"--segment-y",
		`${rect.top - track.top - group.clientTop}px`,
	);
	group.style.setProperty("--segment-w", `${rect.width}px`);
	group.style.setProperty("--segment-h", `${rect.height}px`);
}

if (root.classList.contains("story-site"))
	document.addEventListener("keydown", moveSegmentFocus);

if (
	root.classList.contains("story-site") &&
	"ResizeObserver" in window &&
	inView
) {
	const groups = new ResizeObserver((entries) => {
		for (const { target } of entries) placeIndicator(target);
	});
	new MutationObserver((records) => {
		for (const record of records) {
			// The shared counter emits bursts of decorative glyphs, never controls.
			if (record.target.hasAttribute("data-story-particles")) continue;
			if (record.type === "attributes") {
				const group = record.target.closest(segments);
				if (group) placeIndicator(group);
				continue;
			}
			for (const node of record.addedNodes) {
				if (!(node instanceof Element)) continue;
				wrapFields(node);
				if (glassEnabled()) watch(node, true);
				if (node.matches(segments)) groups.observe(node);
				for (const group of node.querySelectorAll(segments))
					groups.observe(group);
			}
			for (const node of record.removedNodes) {
				if (!(node instanceof Element) || node.isConnected) continue;
				watch(node, false);
				if (node.matches(segments)) groups.unobserve(node);
				for (const group of node.querySelectorAll(segments))
					groups.unobserve(group);
				for (const host of views.keys()) {
					if (node.contains(host)) unmount(host);
				}
			}
		}
	}).observe(document.body, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["aria-pressed"],
	});
	for (const group of document.querySelectorAll(segments))
		groups.observe(group);
	reduced.addEventListener("change", reset);
	forced.addEventListener("change", reset);
	compact.addEventListener("change", repaint);
	new MutationObserver(repaint).observe(document.body, {
		attributes: true,
		attributeFilter: ["data-view"],
	});
	window.addEventListener("scroll", repaint, { passive: true });
	window.addEventListener("pageshow", repaint);
	reset();
}
