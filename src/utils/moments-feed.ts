import type { MomentItem } from "@/types/personalPagesConfig";

type Kind = "text" | "video";
type Filter = Kind | "all";

// A poster, inline emoji or photo attachment alone never makes a video.
export function momentKind(item: MomentItem): Kind {
	return item.media?.type === "bilibili" ? "video" : "text";
}

function normalize(text: string): string {
	return text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
}

function searchableText(card: HTMLElement): string {
	const fields = card.querySelectorAll<HTMLElement>(
		".social-copy [data-i18n-zh], .moment-video-heading [data-i18n-zh], [data-social-link] [data-i18n-zh], .social-meta [data-i18n-zh]",
	);
	return normalize(
		Array.from(fields, ({ dataset }) => [dataset.i18nZh, dataset.i18nEn])
			.flat()
			.join(" "),
	);
}

export function mountMomentsFeed(root: HTMLElement): (() => void) | undefined {
	const controls = root.querySelector<HTMLElement>(".moment-filters");
	const search = root.querySelector<HTMLInputElement>('input[type="search"]');
	const doc = root.ownerDocument;
	const view = doc.defaultView;
	const empty = root.querySelector<HTMLElement>(".moment-empty");
	const status = root.querySelector<HTMLElement>("[data-moment-status]");
	if (!controls || !search || !view || !empty || !status) return;

	const scope = new view.AbortController();
	const options = { signal: scope.signal };
	const buttons = controls.querySelectorAll<HTMLButtonElement>("[data-type]");
	const cards = Array.from(
		root.querySelectorAll<HTMLElement>("[data-moment-kind]"),
		(card) => ({ card, kind: card.dataset.momentKind as Kind, text: "" }),
	);
	let selected: Filter = "all";
	let timer: number | undefined;
	let count = 0;

	const announce = () => {
		status.textContent =
			doc.documentElement.lang === "en"
				? `${count} ${count === 1 ? "post" : "posts"}`
				: `共 ${count} 条动态`;
	};

	const render = () => {
		view.clearTimeout(timer);
		const terms = normalize(search.value).split(" ").filter(Boolean);
		const counts = { all: 0, text: 0, video: 0 };
		for (const entry of cards) {
			const { card, kind } = entry;
			if (terms.length) {
				entry.text ||= searchableText(card);
				if (!terms.every((term) => entry.text.includes(term))) {
					if (!card.hidden) card.hidden = true;
					continue;
				}
			}
			counts.all++;
			counts[kind]++;
			const hidden = selected !== "all" && kind !== selected;
			if (card.hidden !== hidden) card.hidden = hidden;
		}

		// A hidden iframe can keep playing sound, even with display:none.
		for (const frame of root.querySelectorAll("[data-video-frame] iframe")) {
			if (frame.closest("[data-moment-kind][hidden]")) {
				frame
					.closest<HTMLElement & { unload(): void }>("moment-video-player")
					?.unload?.();
			}
		}
		for (const button of buttons) {
			const filter = button.dataset.type as Filter;
			button.setAttribute("aria-pressed", String(selected === filter));
			const badge = button.querySelector(".moment-count");
			if (badge) badge.textContent = String(counts[filter]);
		}
		count = counts[selected];
		empty.hidden = count > 0;
		announce();
	};

	const syncUrl = (clearHash: boolean) => {
		const url = new URL(view.location.href);
		if (selected === "all") url.searchParams.delete("type");
		else url.searchParams.set("type", selected);
		const query = search.value.trim();
		if (query) url.searchParams.set("q", query);
		else url.searchParams.delete("q");
		if (clearHash) url.hash = "";
		if (url.href !== view.location.href) {
			view.history.replaceState(view.history.state, "", url.href);
		}
	};

	const apply = () => {
		const scrolled = root.getBoundingClientRect().top < 0;
		render();
		syncUrl(true);
		if (scrolled) root.scrollIntoView({ block: "start", behavior: "instant" });
	};

	const restore = () => {
		const url = new URL(view.location.href);
		const type = url.searchParams.get("type");
		selected = type === "text" || type === "video" ? type : "all";
		search.value = (url.searchParams.get("q") ?? "").slice(0, 120);
		render();
		// Links from the activity timeline must still reach the requested card.
		const target = doc.getElementById(url.hash.slice(1));
		if (
			target?.hidden &&
			target.hasAttribute("data-moment-kind") &&
			root.contains(target)
		) {
			selected = "all";
			search.value = "";
			render();
			syncUrl(false);
			target.scrollIntoView({ block: "start", behavior: "instant" });
		}
	};

	for (const button of buttons) {
		button.addEventListener(
			"click",
			() => {
				selected = button.dataset.type as Filter;
				apply();
			},
			options,
		);
	}
	search.addEventListener(
		"input",
		(event) => {
			view.clearTimeout(timer);
			if (!(event as InputEvent).isComposing)
				timer = view.setTimeout(apply, 120);
		},
		options,
	);
	search.addEventListener("compositionend", apply, options);
	root.querySelector("[data-reset]")?.addEventListener(
		"click",
		() => {
			search.value = "";
			selected = "all";
			apply();
			buttons[0]?.focus({ preventScroll: true });
		},
		options,
	);
	doc.addEventListener("firefly:language-change", announce, options);
	view.addEventListener("popstate", restore, options);
	view.addEventListener("hashchange", restore, options);
	controls.hidden = false;
	search.closest("label")?.removeAttribute("hidden");
	restore();
	return () => {
		view.clearTimeout(timer);
		scope.abort();
	};
}
