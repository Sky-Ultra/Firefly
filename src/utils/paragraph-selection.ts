import { LANGUAGE_CHANGE_EVENT } from "@/i18n/runtime-language";
import { watchParagraphShare } from "./paragraph-share-preference";

export interface Passage {
	before: string;
	selected: string;
	after: string;
}

const bodySelector = "[data-reading-body] .markdown-content";
const omitted = [
	"[hidden]",
	"[inert]",
	'[aria-hidden="true"]',
	"script",
	"style",
	"noscript",
	"template",
	"button",
	"input",
	"textarea",
	"select",
	"[contenteditable]",
	"svg",
	"iframe",
	"audio",
	"video",
	".anchor",
	".sr-only",
	".copy-button",
	".mermaid-toolbar",
	".plantuml-toolbar",
	".katex-mathml",
	"details:not([open]) > :not(summary)",
].join(",");
const blocks =
	"p,li,h1,h2,h3,h4,h5,h6,blockquote,pre,td,th,figcaption,div,summary,dt,dd";

function owner(node: Node): Element | null {
	return node.nodeType === 1 ? (node as Element) : node.parentElement;
}

/** Resolve the actual range, including repeated phrases and nested inline markup.
 * Read rendered prose only; no cloning or serialization of the article DOM. */
export function readPassage(body: HTMLElement, range: Range): Passage | null {
	if (
		range.collapsed ||
		!body.contains(range.startContainer) ||
		!body.contains(range.endContainer) ||
		body.closest('[hidden], [inert], [aria-hidden="true"]')
	)
		return null;
	const doc = body.ownerDocument;
	const filter = doc.defaultView?.NodeFilter;
	if (!filter) return null;
	let text = "";
	let start = -1;
	let end = -1;
	let previous: Element | null = null;
	const walker = doc.createTreeWalker(
		body,
		filter.SHOW_ELEMENT | filter.SHOW_TEXT,
		{
			acceptNode(node) {
				if (node.nodeType === 3) {
					// Collapsed details may also contain unwrapped text nodes.
					if (node.parentElement?.matches("details:not([open])"))
						return filter.FILTER_REJECT;
					return filter.FILTER_ACCEPT;
				}
				const element = node as HTMLElement;
				if (element.matches(omitted)) return filter.FILTER_REJECT;
				const style = doc.defaultView?.getComputedStyle(element);
				if (style?.display === "none" || style?.visibility === "hidden")
					return filter.FILTER_REJECT;
				return element.tagName === "BR"
					? filter.FILTER_ACCEPT
					: filter.FILTER_SKIP;
			},
		},
	);
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (node.nodeType !== 3) {
			text += "\n";
			continue;
		}
		const raw = node.textContent ?? "";
		const parent = node.parentElement;
		if (!raw || !parent) continue;
		const block = parent.closest(blocks);
		if (!raw.trim() && block !== previous) continue;
		if (previous && previous !== block) text += "\n";
		previous = block;
		// Offsets and slices both use UTF-16. Derive them before folding whitespace.
		const from =
			node === range.startContainer
				? range.startOffset
				: range.comparePoint(node, 0) < 0
					? raw.length
					: 0;
		const to =
			node === range.endContainer
				? range.endOffset
				: range.comparePoint(node, raw.length) > 0
					? 0
					: raw.length;
		if (from < to) {
			if (start < 0) start = text.length + from;
			end = text.length + to;
		}
		text += block?.tagName === "PRE" ? raw : raw.replace(/[\r\n\t]/g, " ");
		if (end >= 0 && text.length - end > 256) break;
	}
	if (start < 0 || !text.slice(start, end).trim()) return null;
	const raw = text.slice(start, end);
	start += raw.length - raw.trimStart().length;
	end -= raw.length - raw.trimEnd().length;
	const tidy = (s: string) =>
		s.replace(/[^\S\n]+/g, " ").replace(/ *\n[\n ]*/g, "\n");
	return {
		before: Array.from(tidy(text.slice(0, start)))
			.slice(-120)
			.join(""),
		selected: tidy(text.slice(start, end)),
		after: Array.from(tidy(text.slice(end)))
			.slice(0, 120)
			.join(""),
	};
}

function selectionBody(post: HTMLElement, range: Range): HTMLElement | null {
	const body = owner(range.startContainer)?.closest<HTMLElement>(bodySelector);
	if (
		!body ||
		!post.contains(body) ||
		!body.contains(range.endContainer) ||
		!body.getClientRects().length ||
		body.closest('[hidden], [inert], [aria-hidden="true"]') ||
		owner(range.startContainer)?.closest(omitted) ||
		owner(range.endContainer)?.closest(omitted)
	)
		return null;
	return body;
}

/** Keep the selection intact while the pointer moves onto the action. */
export function mountParagraphShare(
	post: HTMLElement,
	button: HTMLButtonElement,
	open: (value: Passage, body: HTMLElement) => void,
	isSharing: () => boolean,
): () => void {
	let listeners: AbortController | undefined;
	let frame = 0;
	let dragging = false;
	let range: Range | null = null;
	const dismiss = () => {
		cancelAnimationFrame(frame);
		range = null;
		button.hidden = true;
	};

	const position = () => {
		if (!range || isSharing()) return dismiss();
		const viewport = window.visualViewport;
		const left = viewport?.offsetLeft ?? 0;
		const top = viewport?.offsetTop ?? 0;
		const right = left + (viewport?.width ?? window.innerWidth);
		const bottom = top + (viewport?.height ?? window.innerHeight);
		const nav = document.getElementById("navbar")?.getBoundingClientRect();
		const safeTop = Math.max(top, nav && nav.top <= top + 2 ? nav.bottom : top);
		const rects = Array.from(range.getClientRects()).filter(
			(r) =>
				r.width &&
				r.height &&
				r.bottom > safeTop &&
				r.top < bottom &&
				r.right > left &&
				r.left < right,
		);
		const first = rects[0];
		const last = rects.at(-1);
		if (!first || !last) {
			button.hidden = true;
			return;
		}
		button.hidden = false;
		const { offsetWidth: width, offsetHeight: height } = button;
		const touch = window.matchMedia("(pointer: coarse)").matches;
		// On touch screens leave the native copy menu above the selection.
		const gap = touch ? 20 : 9;
		const below =
			(touch || first.top - height - gap < safeTop) &&
			last.bottom + height + gap <= bottom;
		const line = below ? last : first;
		const x = Math.min(
			right - width - 8,
			Math.max(left + 8, line.left + (line.width - width) / 2),
		);
		const y = below
			? line.bottom + gap
			: Math.max(safeTop + 6, first.top - height - gap);
		button.style.left = `${Math.round(x)}px`;
		button.style.top = `${Math.round(y)}px`;
		button.dataset.side = below ? "below" : "above";
	};
	const update = () => {
		if (dragging || isSharing()) return dismiss();
		if (document.activeElement === button) return;
		const selection = document.getSelection();
		if (selection?.rangeCount !== 1 || selection.isCollapsed) return dismiss();
		const current = selection.getRangeAt(0);
		if (!selectionBody(post, current) || !current.toString().trim())
			return dismiss();
		range = current.cloneRange();
		position();
	};
	const schedule = () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(update);
	};
	const move = () => {
		if (!range) return;
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(position);
	};
	const stop = watchParagraphShare((enabled) => {
		listeners?.abort();
		dismiss();
		dragging = false;
		if (!enabled) return;
		listeners = new AbortController();
		const opts = { signal: listeners.signal };
		document.addEventListener("selectionchange", schedule, opts);
		document.addEventListener(
			"pointerdown",
			(event) => {
				if (button.contains(event.target as Node)) return;
				dragging = event.pointerType === "mouse";
				dismiss();
			},
			{ ...opts, capture: true },
		);
		const finish = () => {
			dragging = false;
			schedule();
		};
		document.addEventListener("pointerup", finish, opts);
		document.addEventListener("pointercancel", finish, opts);
		document.addEventListener(LANGUAGE_CHANGE_EVENT, dismiss, opts);
		document.addEventListener(
			"keydown",
			(event) => {
				if (button.hidden) return;
				if (event.key === "Escape") dismiss();
				if (
					event.key === "Tab" &&
					!event.shiftKey &&
					document.activeElement !== button
				) {
					event.preventDefault();
					button.focus({ preventScroll: true });
				}
			},
			opts,
		);
		window.addEventListener("scroll", move, {
			...opts,
			passive: true,
			capture: true,
		});
		window.addEventListener("resize", move, opts);
		window.visualViewport?.addEventListener("resize", move, opts);
		window.visualViewport?.addEventListener("scroll", move, opts);
		button.addEventListener(
			"pointerdown",
			(event) => event.preventDefault(),
			opts,
		);
		button.addEventListener(
			"mousedown",
			(event) => event.preventDefault(),
			opts,
		);
		button.addEventListener(
			"click",
			() => {
				if (!range || button.hidden || isSharing()) return;
				const body = selectionBody(post, range);
				const passage = body && readPassage(body, range);
				dismiss();
				if (!body || !passage) return;
				document.getSelection()?.removeAllRanges();
				open(passage, body);
			},
			opts,
		);
		schedule();
	});
	return () => {
		stop();
		listeners?.abort();
		dismiss();
	};
}
