import {
	flightCurve,
	flightOrigins,
	flightPath,
	labelPosition,
	relatedUpdates,
	sharedTopics,
} from "@/utils/changelog-graph";

const ease = "cubic-bezier(.23, 1, .32, 1)";
const svg = "http://www.w3.org/2000/svg";
const normalize = (value: string) =>
	value.normalize("NFKC").toLowerCase().trim();

function mount(board: HTMLElement) {
	const scope = new AbortController();
	const { signal } = scope;
	function find<T extends Element = HTMLElement>(
		selector: string,
		root: ParentNode = board,
	): T {
		const element = root.querySelector<T>(selector);
		if (!element) throw new Error(`Missing changelog element: ${selector}`);
		return element;
	}
	const field = find(".log-field");
	const list = find(".log-list");
	const routes = find<SVGGElement>(".log-routes");
	const labels = find(".log-labels");
	// The shared banner and screen-reader title are outside the page slot
	// and receive just a plain string from MainGridLayout.
	const heading = find(".log-heading h1 span");
	for (const title of document.querySelectorAll<HTMLElement>(
		".banner-page-title-text, #swup-container > h1.sr-only",
	)) {
		if (title.textContent !== heading.dataset.i18nZh) continue;
		title.replaceChildren(heading.cloneNode(true));
		window.fireflyLanguage?.apply(title);
	}
	const dialog = find<HTMLDialogElement>("dialog");
	const search = find("[data-search]");
	const query = find("#log-query");
	const input = find<HTMLInputElement>("input");
	const status = find(".log-status");
	const filters = [
		...board.querySelectorAll<HTMLButtonElement>("[data-filter]"),
	];
	const modes = [...board.querySelectorAll<HTMLButtonElement>("[data-mode]")];
	const items = [...list.querySelectorAll<HTMLElement>(".log-item")];
	const index = new Map(items.map((item) => [item.dataset.id, item]));
	// The labels and the details share the same localized topic list.
	const english = new Map<string, string>();
	const nodes = items.map((item, order) => {
		const template = find<HTMLTemplateElement>("template", item);
		const tags =
			template.content.querySelectorAll<HTMLElement>(".log-tags > span");
		const topics = Array.from(tags, ({ dataset }) => {
			const key = dataset.i18nZh ?? "";
			english.set(key, dataset.i18nEn ?? key);
			return key;
		});
		return {
			item,
			order,
			date: find<HTMLTimeElement>("time", item).dateTime,
			linkedDates: item.dataset.linkedDates?.split(" "),
			kind: item.dataset.kind ?? "",
			topics,
		};
	});
	const nodeFor = (item: HTMLElement) => nodes[items.indexOf(item)];
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const mouse = matchMedia("(hover: hover) and (pointer: fine)");
	const motion = () => !reduced.matches && !board.hasAttribute("data-keyboard");
	let visible = items;
	let filter = "all";
	let columns = 0;
	let active: HTMLElement | null = null;
	let highlighted: HTMLElement[] = [];
	let located: HTMLElement | undefined;
	let timer: number | undefined;
	let closeAnimation: Animation | undefined;
	let opener: HTMLElement | undefined;
	const trail: HTMLElement[] = [];

	let frame = 0;
	function clearTrace() {
		cancelAnimationFrame(frame);
		active?.classList.remove("is-source");
		active = null;
		for (const item of highlighted) item.classList.remove("is-linked");
		highlighted = [];
		routes.replaceChildren();
		labels.replaceChildren();
		field.classList.remove("is-tracing");
	}

	// Land just below the title, leaving the heading readable in compact grids.
	const anchor = (item: HTMLElement) => ({
		x: item.offsetLeft + item.offsetWidth / 2,
		y: item.offsetTop + item.offsetHeight * 0.61,
	});

	function trace(item: HTMLElement) {
		if (item === active || dialog.open || board.dataset.view !== "graph")
			return;
		clearTrace();
		active = item;
		const source = nodeFor(item);
		const start = anchor(item);
		const links = relatedUpdates(
			source,
			nodes,
			(other) => !other.item.hidden,
			"graph",
		).filter(
			(other, i) =>
				i === 0 ||
				Math.abs(other.item.offsetTop - item.offsetTop) <= innerHeight * 1.4,
		);
		if (!links.length) return;

		const animate = motion();
		const en = document.documentElement.lang === "en";
		const width = field.clientWidth;
		const top = field.getBoundingClientRect().top;
		const viewport = { top: 90 - top, bottom: innerHeight - 20 - top };
		const targets = links.map(({ item }) => anchor(item));
		const origins = flightOrigins(start, targets);
		const flights = links.map((other, i) => {
			// Days run newest first, but entries within a day are appended in order.
			const newer =
				source.date === other.date
					? source.order > other.order
					: source.date > other.date;
			const { origin, side } = origins[i];
			const curve = flightCurve(origin, targets[i], newer, side);
			const common = newer
				? sharedTopics(source, other)
				: sharedTopics(other, source);
			const label = document.createElement("span");
			label.textContent = en
				? common.map((tag) => english.get(tag) ?? tag).join(", ")
				: common.join("、");
			const line = document.createElementNS(svg, "path");
			line.setAttribute("marker-end", "url(#log-flight-head)");
			return { curve, label, line };
		});

		highlighted = links.map((other) => other.item);
		const occupied: ReturnType<typeof labelPosition>[] = [
			item,
			...highlighted,
		].flatMap((card) => [
			{
				...anchor(card),
				width: card === item ? 66 : 24,
				height: card === item ? 44 : 24,
			},
			...[".log-title", ".log-meta", ".log-foot"].map((selector) => {
				const text = find(selector, card);
				return {
					x: card.offsetLeft + text.offsetLeft + text.offsetWidth / 2,
					y: card.offsetTop + text.offsetTop + text.offsetHeight / 2,
					width: text.offsetWidth,
					height: text.offsetHeight,
				};
			}),
		]);
		field.classList.add("is-tracing");
		item.classList.add("is-source");
		for (const card of highlighted) card.classList.add("is-linked");
		routes.append(...flights.map(({ line }) => line));
		labels.append(...flights.map(({ label }) => label));
		const sizes = flights.map(({ label }) => ({
			width: label.offsetWidth,
			height: label.offsetHeight,
		}));
		for (const [i, { curve, label }] of flights.entries()) {
			const pos = labelPosition(curve, sizes[i], width, occupied, viewport);
			occupied.push({ ...pos, label: true });
			label.style.left = `${pos.x}px`;
			label.style.top = `${pos.y}px`;
		}

		// A single frame loop draws the growing curves. CSS continues the dash
		// movement on arrival without a long-running JavaScript animation.
		const started = performance.now();
		const pending = new Set(flights);
		function draw(now: number) {
			for (const flight of pending) {
				const { curve, line, label } = flight;
				const progress = animate
					? Math.min(1, Math.max(0, now - started) / curve.duration)
					: 1;
				line.setAttribute("d", flightPath(curve, 1 - (1 - progress) ** 3));
				if (progress < 1) continue;
				line.setAttribute("marker-end", "url(#log-flight-end)");
				line.classList.add("is-drawn");
				label.classList.add("is-drawn");
				pending.delete(flight);
			}
			if (pending.size) frame = requestAnimationFrame(draw);
		}
		if (animate) frame = requestAnimationFrame(draw);
		else draw(started);
	}

	// Explicit positions keep the reverse rows and partial last row aligned.
	// Reading order, tab order and the timeline stay chronological.
	function arrange() {
		clearTrace();
		columns =
			board.dataset.view === "graph"
				? Number(getComputedStyle(list).getPropertyValue("--cols"))
				: 0;
		for (const [i, item] of visible.entries()) {
			if (!columns) {
				item.style.gridArea = "";
				continue;
			}
			const row = Math.floor(i / columns);
			const col = row % 2 ? columns - (i % columns) : (i % columns) + 1;
			item.style.gridArea = `${row + 1} / ${col}`;
		}
	}

	function reveal() {
		if (!motion()) return;
		for (const [i, item] of visible
			.slice(0, Math.max(columns * 3, 5))
			.entries()) {
			for (const anim of item.getAnimations()) {
				if (anim.id === "log-in") anim.cancel();
			}
			item.animate(
				[
					{ opacity: 0.18, transform: "translateY(9px) scale(.985)" },
					{ opacity: 1, transform: "none" },
				],
				{
					id: "log-in",
					duration: 265,
					delay: Math.min(128, i * 34),
					easing: ease,
					fill: "backwards",
				},
			);
		}
	}

	const cache = new WeakMap<HTMLElement, string>();
	function matches(item: HTMLElement, words: string[]) {
		if (!words.length) return true;
		let text = cache.get(item);
		if (!text) {
			const values = [
				...item.querySelectorAll<HTMLElement>("[data-i18n-zh]"),
			].flatMap(({ dataset }) => [dataset.i18nZh, dataset.i18nEn]);
			const body = item.querySelector("template")?.content.textContent;
			text = normalize(
				[
					item.dataset.id?.slice(0, 10),
					item.querySelector("time")?.textContent,
					...values,
					body,
				].join(" "),
			);
			cache.set(item, text);
		}
		return words.every((word) => text.includes(word));
	}

	function applyFilter(animate = false) {
		const words = normalize(input.value).split(/\s+/).filter(Boolean);
		visible = items.filter((item) => {
			item.hidden =
				(filter !== "all" && filter !== item.dataset.kind) ||
				!matches(item, words);
			return !item.hidden;
		});
		for (const button of filters)
			button.setAttribute(
				"aria-pressed",
				String(filter === button.dataset.filter),
			);
		find("[data-count]").textContent = String(visible.length);
		status.hidden = filter === "all" && !words.length;
		find(".log-empty").hidden = visible.length !== 0;
		arrange();
		if (animate) reveal();
	}

	function toggleQuery(show: boolean) {
		query.hidden = !show;
		search.setAttribute("aria-expanded", String(show));
		if (show) {
			input.focus({ preventScroll: true });
			if (motion())
				query.animate(
					[
						{ opacity: 0, transform: "translateY(-5px)" },
						{ opacity: 1, transform: "none" },
					],
					{ duration: 190, easing: ease },
				);
		} else {
			input.value = "";
			applyFilter();
			search.focus({ preventScroll: true });
		}
	}

	function locate(item: HTMLElement) {
		if (item.hidden) {
			filter = "all";
			input.value = "";
			applyFilter();
		}
		located?.classList.remove("is-located");
		clearTimeout(timer);
		located = item;
		item.classList.add("is-located");
		item.querySelector("button")?.focus({ preventScroll: true });
		item.scrollIntoView({
			block: "center",
			behavior: motion() ? "smooth" : "instant",
		});
		timer = window.setTimeout(() => item.classList.remove("is-located"), 1600);
	}

	function showEntry(item: HTMLElement, back = false) {
		clearTrace();
		closeAnimation?.cancel();
		closeAnimation = undefined;
		dialog.removeAttribute("data-closing");
		if (!back) trail.push(item);
		const body = find<HTMLTemplateElement>("template", item).content.cloneNode(
			true,
		);
		const title = find("#log-detail-title");
		const heading = item.querySelector(".log-summary")
			? ".log-title span"
			: ".log-topic span";
		title.replaceChildren(find(heading, item).cloneNode(true));
		find(".log-detail").dataset.kind = item.dataset.kind;
		find(".log-detail-meta").replaceChildren(
			find(
				item.dataset.kind === "major" ? ".log-topic" : ".log-kind",
				item,
			).cloneNode(true),
			find(".log-meta time", item).cloneNode(true),
		);
		find(".log-text").replaceChildren(body);
		const links = relatedUpdates(nodeFor(item), nodes).map(({ item }) => item);
		find("[data-back]").hidden = trail.length <= 1;
		find(".log-related").hidden = !links.length;
		find(".log-choices").replaceChildren(
			...links.map((other) => {
				const button = document.createElement("button");
				button.type = "button";
				button.dataset.open = other.dataset.id;
				button.dataset.kind = other.dataset.kind;
				button.append(
					find(".log-dot", other).cloneNode(true),
					find(".log-meta time", other).cloneNode(true),
					find(".log-title span", other).cloneNode(true),
				);
				return button;
			}),
		);
		const scroll = find(".log-scroll");
		window.fireflyLanguage?.apply(dialog);
		const entering = !dialog.open;
		if (entering) dialog.showModal();
		scroll.scrollTop = 0;
		title.focus({ preventScroll: true });
		if (!motion()) return;
		if (entering) {
			dialog.animate(
				[
					{ transform: "translateY(12px) scale(.965)", opacity: 0 },
					{ transform: "none", opacity: 1 },
				],
				{ duration: 280, easing: ease },
			);
		} else {
			for (const animation of scroll.getAnimations()) animation.cancel();
			scroll.animate(
				[
					{ transform: `translateX(${back ? -12 : 12}px)`, opacity: 0.45 },
					{ transform: "none", opacity: 1 },
				],
				{ duration: 200, easing: ease },
			);
		}
	}

	function closeEntry(jump = false) {
		if (!dialog.open || closeAnimation) return;
		const target = trail.at(-1);
		const finish = () => {
			dialog.close();
			dialog.removeAttribute("data-closing");
			closeAnimation = undefined;
			trail.length = 0;
			if (jump && target) locate(target);
			else opener?.focus({ preventScroll: true });
			opener = undefined;
		};
		if (!motion()) return finish();
		dialog.setAttribute("data-closing", "");
		closeAnimation = dialog.animate(
			[{ transform: "translateY(6px) scale(.985)", opacity: 0 }],
			{ duration: 155, easing: ease },
		);
		closeAnimation.onfinish = finish;
	}

	board.addEventListener(
		"click",
		(event) => {
			if (!(event.target instanceof Element)) return;
			if (event.target === dialog) return closeEntry();
			const button = event.target.closest("button");
			if (!button) {
				if (dialog.open && event.target.closest("a")) {
					dialog.close();
					trail.length = 0;
					opener = undefined;
				}
				return;
			}
			const { mode, open, filter: chosen } = button.dataset;
			if (open) {
				if (!dialog.open) opener = button;
				const entry = index.get(open);
				if (entry) showEntry(entry);
			} else if (button.hasAttribute("data-close")) closeEntry();
			else if (button.hasAttribute("data-locate")) closeEntry(true);
			else if (button.hasAttribute("data-back") && trail.length > 1) {
				trail.pop();
				showEntry(trail[trail.length - 1], true);
			} else if (button === search || button.hasAttribute("data-clear"))
				toggleQuery(Boolean(query.hidden));
			else if (chosen || button.hasAttribute("data-reset")) {
				filter = chosen && chosen !== filter ? chosen : "all";
				if (!chosen) {
					input.value = "";
					filters[0]?.focus({ preventScroll: true });
				}
				applyFilter(true);
			} else if (mode && mode !== board.dataset.view) {
				board.dataset.view = mode;
				for (const choice of modes)
					choice.setAttribute(
						"aria-pressed",
						String(mode === choice.dataset.mode),
					);
				arrange();
				reveal();
			}
		},
		{ signal },
	);
	input.addEventListener("input", () => applyFilter(), { signal });
	dialog.addEventListener(
		"cancel",
		(event) => {
			event.preventDefault();
			closeEntry();
		},
		{ signal },
	);
	board.addEventListener(
		"keydown",
		(event) => {
			board.setAttribute("data-keyboard", "");
			if (event.key === "Escape" && !dialog.open && !query.hidden)
				toggleQuery(false);
		},
		{ signal },
	);
	board.addEventListener(
		"pointerdown",
		() => board.removeAttribute("data-keyboard"),
		{ signal },
	);
	list.addEventListener(
		"pointermove",
		(event) => {
			if (
				!mouse.matches ||
				event.pointerType === "touch" ||
				!(event.target instanceof Element)
			)
				return;
			board.removeAttribute("data-keyboard");
			const item = event.target.closest<HTMLElement>(".log-item");
			if (item) trace(item);
		},
		{ signal },
	);
	list.addEventListener("pointerleave", clearTrace, { signal });
	// A stationary mouse should not select every card scrolled past.
	window.addEventListener(
		"scroll",
		() => {
			if (active && !board.hasAttribute("data-keyboard")) clearTrace();
		},
		{ signal, passive: true },
	);
	list.addEventListener(
		"focusin",
		(event) => {
			if (
				!(event.target instanceof Element) ||
				!event.target.matches(":focus-visible")
			)
				return;
			const item = event.target.closest<HTMLElement>(".log-item");
			if (item) {
				board.setAttribute("data-keyboard", "");
				trace(item);
			}
		},
		{ signal },
	);
	list.addEventListener("focusout", clearTrace, { signal });
	document.addEventListener("firefly:language-change", clearTrace, { signal });
	const resize = new ResizeObserver(() => {
		if (
			board.dataset.view === "graph" &&
			columns !== Number(getComputedStyle(list).getPropertyValue("--cols"))
		)
			arrange();
		else if (active) {
			const previous = active;
			clearTrace();
			trace(previous);
		}
	});
	resize.observe(list);
	find(".log-tools").hidden = false;
	arrange();
	const once = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			if (entry.target === list) reveal();
			else entry.target.classList.add("is-visible");
			once.unobserve(entry.target);
		}
	});
	once.observe(find(".log-hero"));
	once.observe(list);

	return () => {
		scope.abort();
		clearTrace();
		closeAnimation?.cancel();
		clearTimeout(timer);
		once.disconnect();
		resize.disconnect();
		if (dialog.open) dialog.close();
	};
}

class ChangelogBoard extends HTMLElement {
	private dispose?: () => void;

	connectedCallback(): void {
		this.dispose ??= mount(this);
	}

	disconnectedCallback(): void {
		this.dispose?.();
		this.dispose = undefined;
	}
}

if (!customElements.get("changelog-board"))
	customElements.define("changelog-board", ChangelogBoard);
