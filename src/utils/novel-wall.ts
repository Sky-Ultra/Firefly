import { normalizeNovelTitle } from "@/utils/novel-utils";

export interface NovelFacetRecord {
	sources: readonly string[];
	categories: readonly string[];
	search: string;
}
export interface NovelFilters {
	source: string;
	category: string;
	query: string;
}

function searchTerms(query: string) {
	return query.trim().split(/\s+/).map(normalizeNovelTitle).filter(Boolean);
}

export function matchesNovelFilters(
	record: NovelFacetRecord,
	filters: NovelFilters,
): boolean {
	const search = normalizeNovelTitle(record.search);
	return (
		(filters.source === "all" || record.sources.includes(filters.source)) &&
		(filters.category === "all" ||
			record.categories.includes(filters.category)) &&
		searchTerms(filters.query).every((term) => search.includes(term))
	);
}

const PAGE_SIZE = 20;

export function mountNovelWall(wall: HTMLElement): () => void {
	const get = <T extends HTMLElement = HTMLElement>(key: string) =>
		wall.querySelector<T>(`[data-novel-${key}]`);
	const grid = get("grid");
	const input = get<HTMLInputElement>("search");
	const sort = get<HTMLSelectElement>("sort");
	const results = get("results");
	const pageLabel = get("page");
	const pagination = get("pagination");
	const empty = get("empty");
	const tools = get("tools");
	const previous = get<HTMLButtonElement>("previous");
	const next = get<HTMLButtonElement>("next");
	const recent = get<HTMLButtonElement>("recent");
	const pageSelect = get<HTMLSelectElement>("jump");
	const views = Array.from(
		wall.querySelectorAll<HTMLButtonElement>("[data-novel-view]"),
	);
	const categories = Array.from(
		wall.querySelectorAll<HTMLButtonElement>("[data-novel-category]"),
	);
	if (
		!grid ||
		!input ||
		!sort ||
		!results ||
		!pageLabel ||
		!pagination ||
		!empty ||
		!tools ||
		!previous ||
		!next
	)
		return () => {};

	const list = Array.from(
		grid.querySelectorAll<HTMLElement>("[data-novel-item]"),
	).map((element, index) => ({
		element,
		index: Number(element.dataset.order ?? index),
		title: element.dataset.title || "",
		author: element.dataset.author || "",
		titleEn: element.dataset.titleEn || element.dataset.title || "",
		authorEn: element.dataset.authorEn || element.dataset.author || "",
		isNew: element.hasAttribute("data-latest"),
		categories: (element.dataset.categories || "").split(" "),
		search: normalizeNovelTitle(element.dataset.search || ""),
	}));
	const scope = new AbortController();
	const options = { signal: scope.signal };
	const english = () => document.documentElement.lang.startsWith("en");
	const collators = ["zh-CN", "en"].map(
		(locale) =>
			new Intl.Collator(locale, { numeric: true, sensitivity: "base" }),
	);
	let page = 1;
	let category = "all";
	let recentOnly = false;
	let view = "cards";
	let searchTimer: number | undefined;

	const saveLocation = () => {
		const url = new window.URL(window.location.href);
		if (!["http:", "https:"].includes(url.protocol)) return;
		for (const [key, value] of Object.entries({
			q: input.value.trim(),
			category: category === "all" ? "" : category,
			order: sort.value === "original" ? "" : sort.value,
			page: page === 1 ? "" : String(page),
			view: view === "cards" ? "" : view,
			latest: recentOnly ? "1" : "",
		})) {
			if (value) url.searchParams.set(key, value);
			else url.searchParams.delete(key);
		}
		if (url.href !== window.location.href)
			window.history.replaceState(window.history.state, "", url.href);
	};
	const render = () => {
		const en = english();
		const terms = searchTerms(input.value);
		const matches = list.filter(
			(book) =>
				(!recentOnly || book.isNew) &&
				terms.every((t) => book.search.includes(t)),
		);
		const counts = new Map<string, number>([["all", matches.length]]);
		for (const book of matches)
			for (const key of book.categories)
				counts.set(key, (counts.get(key) ?? 0) + 1);
		for (const button of categories) {
			const key = button.dataset.novelCategory || "all";
			const count = counts.get(key) ?? 0;
			button.setAttribute("aria-pressed", String(category === key));
			button.disabled = count === 0 && key !== "all" && key !== category;
			const counter = button.querySelector("[data-filter-count]");
			if (counter) counter.textContent = String(count);
		}
		const selected = matches.filter(
			(book) => category === "all" || book.categories.includes(category),
		);
		const { compare } = collators[en ? 1 : 0];
		const title = en ? "titleEn" : "title";
		const author = en ? "authorEn" : "author";
		selected.sort((a, b) =>
			sort.value === "title"
				? compare(a[title], b[title])
				: sort.value === "author"
					? compare(a[author], b[author]) || compare(a[title], b[title])
					: a.index - b.index,
		);
		const pages = Math.max(1, Math.ceil(selected.length / PAGE_SIZE));
		page = Math.min(page, pages);
		const start = (page - 1) * PAGE_SIZE;
		const shown = selected.slice(start, start + PAGE_SIZE);
		const visible = new Set(shown);
		for (const book of list) book.element.hidden = !visible.has(book);
		// Reorder only visible books. Keep the rest mounted for subsequent filters.
		shown.forEach(({ element }, i) => {
			if (grid.children[i] !== element)
				grid.insertBefore(element, grid.children[i] ?? null);
		});
		wall.dataset.layout = view;
		for (const button of views)
			button.setAttribute(
				"aria-pressed",
				String(view === button.dataset.novelView),
			);
		recent?.setAttribute("aria-pressed", String(recentOnly));
		results.textContent = en
			? `${selected.length} of ${list.length} works`
			: `共 ${selected.length} 部作品 / 收录 ${list.length} 部`;
		pageLabel.textContent = en
			? `Page ${page} / ${pages}`
			: `第 ${page} / ${pages} 页`;
		if (pageSelect) {
			pageSelect.hidden = pages <= 1;
			const locale = en ? "en" : "zh";
			if (pageSelect.options.length !== pages || pageSelect.lang !== locale) {
				pageSelect.lang = locale;
				pageSelect.replaceChildren(
					...Array.from({ length: pages }, (_, index) => {
						const option = document.createElement("option");
						option.value = String(index + 1);
						option.textContent = en
							? `Page ${index + 1} of ${pages}`
							: `第 ${index + 1} / ${pages} 页`;
						return option;
					}),
				);
			}
			pageSelect.value = String(page);
			pageSelect.setAttribute(
				"aria-label",
				en ? "Jump to page" : "跳转到指定页",
			);
		}
		pagination.hidden = pages === 1;
		empty.hidden = selected.length > 0;
		previous.disabled = page === 1;
		next.disabled = page === pages;
		saveLocation();
	};
	const restore = () => {
		window.clearTimeout(searchTimer);
		const params = new window.URL(window.location.href).searchParams;
		const candidate = params.get("category");
		category =
			candidate &&
			categories.some((button) => button.dataset.novelCategory === candidate)
				? candidate
				: "all";
		input.value = params.get("q") ?? "";
		const order = params.get("order");
		sort.value = order === "title" || order === "author" ? order : "original";
		recentOnly = Boolean(recent) && params.get("latest") === "1";
		view = params.get("view") === "list" ? "list" : "cards";
		const raw = Number(params.get("page"));
		page = Number.isSafeInteger(raw) && raw > 0 ? raw : 1;
		render();
	};
	const refilter = () => {
		window.clearTimeout(searchTimer);
		page = 1;
		render();
	};
	const flip = (value: number) => {
		window.clearTimeout(searchTimer);
		page = Math.max(1, value);
		render();
		grid.focus({ preventScroll: true });
		grid.scrollIntoView({
			block: "start",
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
				? "instant"
				: "smooth",
		});
	};
	input.addEventListener(
		"input",
		(event) => {
			window.clearTimeout(searchTimer);
			if (!(event as InputEvent).isComposing)
				searchTimer = window.setTimeout(refilter, 120);
		},
		options,
	);
	input.addEventListener("compositionend", refilter, options);
	sort.addEventListener("change", refilter, options);
	pageSelect?.addEventListener(
		"change",
		() => flip(Number(pageSelect.value)),
		options,
	);
	wall.addEventListener(
		"click",
		(event) => {
			const target =
				event.target instanceof Element
					? event.target.closest<HTMLButtonElement>("button")
					: null;
			if (!target || target.disabled) return;
			if (target.hasAttribute("data-novel-reset")) {
				category = "all";
				recentOnly = false;
				input.value = "";
				sort.value = "original";
				refilter();
				input.focus();
			} else if (target === recent) {
				recentOnly = !recentOnly;
				refilter();
			} else if (target.dataset.novelCategory) {
				category = target.dataset.novelCategory;
				refilter();
			} else if (target.dataset.novelView) {
				view = target.dataset.novelView;
				render();
			} else if (target === previous || target === next) {
				flip(page + (target === next ? 1 : -1));
			}
		},
		options,
	);
	document.addEventListener("firefly:language-change", render, options);
	window.addEventListener("popstate", restore, options);
	tools.hidden = false;
	if (recent) recent.hidden = false;
	restore();
	return () => {
		window.clearTimeout(searchTimer);
		scope.abort();
	};
}
