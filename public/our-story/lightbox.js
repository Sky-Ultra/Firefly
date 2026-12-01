const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
const element = (tag, name) => {
	const node = document.createElement(tag);
	node.className = "sc-lightbox-" + name;
	return node;
};

export function openLightbox(host, slides, index, trigger) {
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
	let zoom = 1,
		x = 0,
		y = 0;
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
	const smaller = action(bar, "缩小", "−", "tool", () => magnify(zoom / 1.5));
	const larger = action(bar, "放大", "＋", "tool", () => magnify(zoom * 1.5));
	const close = action(bar, "关闭查看器", "×", "tool", () => dialog.close());
	close.autofocus = true;
	const prev = action(dialog, "上一张", "‹", "prev", () => show(index - 1));
	const next = action(dialog, "下一张", "›", "next", () => show(index + 1));
	stage.append(image, message);
	dialog.prepend(bar);
	dialog.append(stage, caption);
	host.append(dialog);
	const contacts = new Map();
	let origin,
		lastTap = 0;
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
	function magnify(value, clientX, clientY) {
		const bounds = stage.getBoundingClientRect();
		const px = clientX == null ? 0 : clientX - bounds.left - bounds.width / 2;
		const py = clientY == null ? 0 : clientY - bounds.top - bounds.height / 2;
		const target = clamp(value, 1, 5);
		x = px - ((px - x) * target) / zoom;
		y = py - ((py - y) * target) / zoom;
		zoom = target;
		paint();
	}
	function show(wanted) {
		if (wanted < 0 || wanted >= slides.length) return;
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
		message.textContent = "";
		paint();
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
	function span() {
		const [a, b] = contacts.values();
		return Math.hypot(a.x - b.x, a.y - b.y);
	}
	function anchor(multi) {
		const [p] = contacts.values();
		origin = {
			...p,
			panX: x,
			panY: y,
			zoom,
			span: contacts.size > 1 ? span() : 0,
			multi,
		};
	}
	stage.addEventListener("pointerdown", (event) => {
		if (event.button !== 0 || contacts.size === 2) return;
		stage.setPointerCapture(event.pointerId);
		contacts.set(event.pointerId, { x: event.clientX, y: event.clientY });
		anchor(contacts.size > 1);
		origin.background = event.target === stage;
	});
	stage.addEventListener("pointermove", (event) => {
		if (!contacts.has(event.pointerId)) return;
		contacts.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (contacts.size === 2 && origin.span) {
			const [a, b] = contacts.values();
			magnify(
				(origin.zoom * span()) / origin.span,
				(a.x + b.x) / 2,
				(a.y + b.y) / 2,
			);
		} else if (zoom > 1) {
			x = origin.panX + event.clientX - origin.x;
			y = origin.panY + event.clientY - origin.y;
			paint();
		}
	});
	function finish(event) {
		if (!contacts.delete(event.pointerId)) return;
		if (contacts.size) {
			anchor(true);
			return;
		}
		if (event.type === "pointercancel" || origin.multi) return;
		const dx = event.clientX - origin.x,
			dy = event.clientY - origin.y;
		if (zoom === 1 && Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.3) {
			show(index + (dx < 0 ? 1 : -1));
		} else if (zoom === 1 && dy > 100 && dy > Math.abs(dx) * 1.3) {
			dialog.close();
		} else if (Math.hypot(dx, dy) < 8) {
			if (origin.background) {
				dialog.close();
				return;
			}
			const now = performance.now();
			if (lastTap && now - lastTap < 320) {
				magnify(zoom > 1 ? 1 : 2.5, event.clientX, event.clientY);
				lastTap = 0;
			} else lastTap = now;
		}
	}
	stage.addEventListener("pointerup", finish);
	stage.addEventListener("pointercancel", finish);
	dialog.addEventListener("keydown", (event) => {
		switch (event.key) {
			case "ArrowLeft":
				show(index - 1);
				break;
			case "ArrowRight":
				show(index + 1);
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
