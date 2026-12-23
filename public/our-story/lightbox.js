const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const element = (tag, name) => {
	const node = document.createElement(tag);
	node.className = "sc-lightbox-" + name;
	return node;
};

export function openLightbox(
	host,
	slides,
	initialIndex,
	trigger,
	fromPointer = false,
) {
	let index = initialIndex;
	if (!slides[index]) return;
	const dialog = document.createElement("dialog");
	dialog.className = "sc-lightbox";
	dialog.ariaLabel = "照片查看器";
	const bar = element("header", "bar");
	const count = element("span", "count");
	count.setAttribute("aria-live", "polite");
	const stage = element("div", "stage");
	const image = element("img", "image");
	image.draggable = false;
	const caption = element("p", "caption");
	const message = element("span", "message");
	message.setAttribute("role", "status");
	let zoom = 1;
	let x = 0;
	let y = 0;
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	let slideMotion;
	let opening;
	let closing = false;
	let first = fromPointer;
	let enteringFrom = 0;
	const canAnimate = () => !reduced.matches && Boolean(image.animate);
	const ease = "cubic-bezier(.22, 1, .36, 1)";
	function thumbnailTransform() {
		const source = trigger.getBoundingClientRect();
		const target = image.getBoundingClientRect();
		if (
			!source.width ||
			!target.width ||
			!target.height ||
			source.bottom < 0 ||
			source.top > innerHeight
		)
			return;
		const dx =
			source.left + source.width / 2 - (target.left + target.width / 2);
		const dy =
			source.top + source.height / 2 - (target.top + target.height / 2);
		const size = Math.min(
			source.width / target.width,
			source.height / target.height,
			1,
		);
		return `translate(${dx}px, ${dy}px) scale(${size})`;
	}
	function dismiss(pull = false) {
		if (closing) return;
		if (!canAnimate()) return dialog.close();
		closing = true;
		const target = pull
			? "translateY(20vh)"
			: index === initialIndex && zoom === 1
				? thumbnailTransform()
				: undefined;
		if (target) {
			image.animate(
				[
					{ transform: getComputedStyle(image).transform },
					{ transform: target },
				],
				{
					duration: 180,
					easing: "cubic-bezier(.36,0,.56,1)",
					fill: "forwards",
				},
			);
		}
		const fade = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
			duration: 180,
			easing: "ease-out",
			fill: "forwards",
		});
		fade.onfinish = () => dialog.close();
	}
	function resetShade() {
		dialog.classList.remove("is-pulling");
		dialog.style.removeProperty("--photo-shade");
	}
	function settle(from = getComputedStyle(image).translate, opacity = 1) {
		slideMotion?.cancel();
		image.style.translate = "";
		if (!canAnimate() || from === "none") return;
		slideMotion = image.animate(
			[
				{ translate: from, opacity },
				{ translate: "0px 0px", opacity: 1 },
			],
			{ duration: 240, easing: ease },
		);
	}
	function action(parent, label, glyph, name, run) {
		const button = element("button", name);
		button.type = "button";
		button.ariaLabel = button.title = label;
		button.textContent = glyph;
		button.addEventListener("click", run);
		parent.append(button);
		return button;
	}
	bar.append(count);
	const smaller = action(bar, "缩小", "−", "tool", (event) =>
		magnify(zoom / 1.5, null, null, event.detail > 0),
	);
	const larger = action(bar, "放大", "＋", "tool", (event) =>
		magnify(zoom * 1.5, null, null, event.detail > 0),
	);
	const close = action(bar, "关闭查看器", "×", "tool", (event) =>
		event.detail ? dismiss() : dialog.close(),
	);
	close.autofocus = true;
	const prev = action(dialog, "上一张", "‹", "prev", () => show(index - 1));
	const next = action(dialog, "下一张", "›", "next", () => show(index + 1));
	stage.append(image, message);
	dialog.prepend(bar);
	dialog.append(stage, caption);
	host.append(dialog);
	const contacts = new Map();
	let origin;
	let lastTap;
	function paint() {
		const maxX = Math.max(
			0,
			(image.offsetWidth * zoom - stage.clientWidth) / 2,
		);
		const maxY = Math.max(
			0,
			(image.offsetHeight * zoom - stage.clientHeight) / 2,
		);
		x = clamp(x, -maxX, maxX);
		y = clamp(y, -maxY, maxY);
		image.style.transform =
			"translate(" + x + "px," + y + "px) scale(" + zoom + ")";
		stage.classList.toggle("is-zoomed", zoom > 1);
		smaller.disabled = zoom === 1;
		larger.disabled = zoom === 5;
	}
	function magnify(value, clientX, clientY, animate = false) {
		const from = animate && canAnimate() && getComputedStyle(image).transform;
		opening?.cancel();
		const bounds = stage.getBoundingClientRect();
		const px = clientX == null ? 0 : clientX - bounds.left - bounds.width / 2;
		const py = clientY == null ? 0 : clientY - bounds.top - bounds.height / 2;
		const target = clamp(value, 1, 5);
		x = px - ((px - x) * target) / zoom;
		y = py - ((py - y) * target) / zoom;
		zoom = target;
		paint();
		if (from) {
			opening = image.animate(
				[{ transform: from }, { transform: image.style.transform }],
				{ duration: 220, easing: ease },
			);
		}
	}
	function show(wanted, animate = true) {
		if (closing) return;
		resetShade();
		if (wanted < 0 || wanted >= slides.length) {
			settle();
			return;
		}
		enteringFrom = animate ? Math.sign(wanted - index) * 32 : 0;
		if (wanted !== index) first = false;
		lastTap = undefined;
		opening?.cancel();
		slideMotion?.cancel();
		image.style.translate = "";
		index = wanted;
		const slide = slides[index];
		zoom = 1;
		x = y = 0;
		paint();
		count.textContent = index + 1 + " / " + slides.length;
		prev.disabled = index === 0;
		next.disabled = index === slides.length - 1;
		prev.hidden = next.hidden = slides.length === 1;
		caption.textContent = slide.caption || "";
		image.alt = slide.alt || slide.caption || "第 " + (index + 1) + " 张照片";
		message.textContent = "正在载入照片…";
		image.src = slide.src;
	}
	image.addEventListener("load", () => {
		if (!dialog.open || closing) return;
		message.textContent = "";
		paint();
		if (first && canAnimate() && !contacts.size) {
			const origin = thumbnailTransform();
			if (origin)
				opening = image.animate(
					[
						{ transform: origin, opacity: 0.4 },
						{ transform: image.style.transform, opacity: 1 },
					],
					{ duration: 280, easing: ease },
				);
		}
		first = false;
		if (enteringFrom) settle(enteringFrom + "px 0px", 0.35);
		enteringFrom = 0;
	});
	image.addEventListener("error", () => {
		message.textContent = "未能载入这张照片。";
	});
	stage.addEventListener(
		"wheel",
		(event) => {
			event.preventDefault();
			magnify(
				zoom * Math.exp(-event.deltaY * 0.002),
				event.clientX,
				event.clientY,
			);
		},
		{ passive: false },
	);
	function pinch() {
		const [a, b] = contacts.values();
		const bounds = stage.getBoundingClientRect();
		return {
			span: Math.hypot(a.x - b.x, a.y - b.y),
			x: (a.x + b.x - bounds.width) / 2 - bounds.left,
			y: (a.y + b.y - bounds.height) / 2 - bounds.top,
		};
	}
	function anchor(multi) {
		const [p] = contacts.values();
		const shift = getComputedStyle(image).translate.split(" ");
		slideMotion?.cancel();
		const offsetX = multi ? 0 : Number.parseFloat(shift[0]) || 0;
		const offsetY = multi ? 0 : Number.parseFloat(shift[1]) || 0;
		image.style.translate = offsetX + "px " + offsetY + "px";
		origin = {
			...p,
			offsetX,
			offsetY,
			sampleX: p.x,
			sampleY: p.y,
			sampleTime: performance.now(),
			speedX: 0,
			speedY: 0,
			panX: x,
			panY: y,
			zoom,
			pinch: contacts.size > 1 ? pinch() : null,
			multi,
		};
	}
	stage.addEventListener("pointerdown", (event) => {
		if (closing || event.button !== 0 || contacts.size === 2) return;
		if (opening?.playState === "running" && !first) {
			// Pick up an interrupted zoom where the fingers met the image.
			const matrix = new DOMMatrixReadOnly(getComputedStyle(image).transform);
			zoom = clamp(matrix.a, 1, 5);
			x = matrix.e;
			y = matrix.f;
			paint();
		}
		opening?.cancel();
		resetShade();
		stage.setPointerCapture(event.pointerId);
		contacts.set(event.pointerId, { x: event.clientX, y: event.clientY });
		anchor(contacts.size > 1);
		origin.background = event.target === stage;
	});
	stage.addEventListener("pointermove", (event) => {
		if (!contacts.has(event.pointerId)) return;
		contacts.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (contacts.size === 2 && origin.pinch?.span) {
			// Keep the same point of the photo between both fingers as they move.
			const center = pinch();
			zoom = clamp((origin.zoom * center.span) / origin.pinch.span, 1, 5);
			x = center.x - ((origin.pinch.x - origin.panX) * zoom) / origin.zoom;
			y = center.y - ((origin.pinch.y - origin.panY) * zoom) / origin.zoom;
			paint();
		} else if (zoom > 1) {
			x = origin.panX + event.clientX - origin.x;
			y = origin.panY + event.clientY - origin.y;
			paint();
		} else if (!origin.multi) {
			const dx = event.clientX - origin.x;
			const dy = event.clientY - origin.y;
			const now = performance.now();
			const delta = now - origin.sampleTime;
			if (delta >= 12) {
				origin.speedX = (event.clientX - origin.sampleX) / delta;
				origin.speedY = (event.clientY - origin.sampleY) / delta;
				origin.sampleTime = now;
				origin.sampleX = event.clientX;
				origin.sampleY = event.clientY;
			}
			if (reduced.matches) return;
			const horizontal = Math.abs(dx) > Math.abs(dy);
			const edge = dx > 0 ? index === 0 : index === slides.length - 1;
			const offset = horizontal ? dx / (edge ? 4 : 1) : 0;
			const pull = horizontal ? 0 : dy > 0 ? dy : dy / 4;
			dialog.classList.toggle("is-pulling", pull > 0);
			dialog.style.setProperty(
				"--photo-shade",
				String(1 - clamp(pull / 310, 0, 0.68)),
			);
			image.style.translate =
				offset + origin.offsetX + "px " + (pull + origin.offsetY) + "px";
		}
	});
	function finish(event) {
		if (!contacts.delete(event.pointerId)) return;
		if (contacts.size) {
			anchor(true);
			return;
		}
		if (event.type !== "pointerup" || origin.multi) {
			lastTap = undefined;
			resetShade();
			settle();
			return;
		}
		const dx = event.clientX - origin.x;
		const dy = event.clientY - origin.y;
		const recent = performance.now() - origin.sampleTime < 90;
		const flick =
			recent && Math.abs(dx) > 16 && origin.speedX * Math.sign(dx) > 0.5;
		const swipeDown = recent && dy > 68 && origin.speedY > 0.65;
		if (Math.hypot(dx, dy) >= 8) lastTap = undefined;
		if (
			zoom === 1 &&
			(Math.abs(dx) > 42 || flick) &&
			Math.abs(dx) > Math.abs(dy) * 1.3
		) {
			show(index + (dx < 0 ? 1 : -1));
		} else if (
			zoom === 1 &&
			(dy > 100 || swipeDown) &&
			dy > Math.abs(dx) * 1.3
		) {
			dismiss(true);
		} else {
			resetShade();
			settle();
			if (Math.hypot(dx, dy) >= 8) return;
			if (origin.background) {
				dismiss();
				return;
			}
			const now = performance.now();
			if (
				lastTap &&
				now - lastTap.time < 320 &&
				Math.hypot(lastTap.x - event.clientX, lastTap.y - event.clientY) < 32
			) {
				magnify(zoom > 1 ? 1 : 2.5, event.clientX, event.clientY, true);
				lastTap = undefined;
			} else lastTap = { time: now, x: event.clientX, y: event.clientY };
		}
	}
	stage.addEventListener("pointerup", finish);
	stage.addEventListener("pointercancel", finish);
	stage.addEventListener("lostpointercapture", finish);
	dialog.addEventListener("keydown", (event) => {
		switch (event.key) {
			case "ArrowLeft":
				show(index - 1, false);
				break;
			case "ArrowRight":
				show(index + 1, false);
				break;
			case "+":
			case "=":
				magnify(zoom * 1.5);
				break;
			case "-":
				magnify(zoom / 1.5);
				break;
			case "0":
				magnify(1);
				break;
			default:
				return;
		}
		event.preventDefault();
	});
	dialog.addEventListener(
		"close",
		() => {
			dialog.remove();
			if (trigger.isConnected) trigger.focus({ preventScroll: true });
		},
		{ once: true },
	);
	dialog.showModal();
	show(index);
}
