import readingTime from "reading-time/lib/reading-time.js";

export const HOME = "https://xiaoxiaoboluo.cn/";
// Pin the light article-share hue locally. No site preferences or CSS are read.
export const PINK = "oklch(0.70 0.14 360)";
export const formats = {
	poster: { label: "分享海报", width: 425, scales: [2, 3, 5] },
	long: { label: "自由长图", scales: [1, 2, 4] },
	phone: {
		label: "手机竖屏",
		width: 360,
		height: 780,
		top: 28,
		bottom: 50,
		scales: [2, 3, 5],
	},
	text: { label: "纯文字" },
};
export const defaults = {
	width: 600,
	font: 18,
	phoneFont: 17,
	posterFont: 14,
	lineSpacing: 100,
	fontFamily: "sans",
	quality: 1,
	accent: PINK,
	paper: "#ffffff",
	highlights: "theme",
	marker: "#f9c7d9",
};

export const headerDefaults = {
	showHeader: true,
	showWords: true,
	showMinutes: true,
	showDate: true,
	showAuthor: false,
	showParagraphs: false,
	headerPosition: "before",
	pace: 200,
};

// Keep the same mixed CJK/Latin word counting and rounding as the blog.
// Only count visible body text. Links, code fences and local asset IDs would
// otherwise inflate the reading time.
export function bodyStats(tree, pace) {
	let paragraphs = 0;
	const blocks = new Set([
		"paragraph",
		"heading",
		"tableRow",
		"code",
		"listItem",
		"tableCell",
	]);
	function visible(node) {
		if (
			[
				"image",
				"imageReference",
				"definition",
				"html",
				"thematicBreak",
			].includes(node.type)
		)
			return "";
		if (node.type === "break") return "\n";
		const content = node.value ?? node.children?.map(visible).join("") ?? "";
		if (node.type === "paragraph" && content.trim()) paragraphs++;
		return blocks.has(node.type) ? `${content}\n` : content;
	}
	const body = visible(tree).trim();
	const { words, minutes } = readingTime(body, { wordsPerMinute: pace });
	return {
		words,
		minutes: words ? Math.max(1, Math.round(minutes)) : 0,
		paragraphs,
	};
}

export function headerItems(doc, stats) {
	if (!doc.showHeader) return [];
	const items = [];
	function add(key, text) {
		if (text) items.push({ key, text });
	}
	add("category", doc.category.trim());
	if (doc.showAuthor) add("person", doc.author.trim());
	// The poster already carries its date on the cover.
	if (doc.showDate && doc.mode !== "poster") add("calendar", doc.date.trim());
	if (doc.showWords) add("words", `${stats.words.toLocaleString("zh-CN")} 字`);
	if (doc.showMinutes) add("clock", `约 ${stats.minutes} 分钟`);
	if (doc.showParagraphs) add("paragraphs", `${stats.paragraphs} 段`);
	add("extra", doc.headerNote.trim());
	return items;
}

export function resolveLink(source, custom) {
	if (source === "none") return "";
	if (source === "home") return HOME;
	const address = custom.trim();
	if (!address || /[\s\\]/.test(address)) return "";
	try {
		const url = new URL(
			/^[a-z]+:/i.test(address) ? address : `https://${address}`,
		);
		if (
			!/^https?:$/.test(url.protocol) ||
			url.username ||
			url.password ||
			!url.hostname
		)
			return "";
		return url.href;
	} catch {
		return "";
	}
}

export function metadata(doc) {
	const link = resolveLink(doc.linkMode, doc.custom);
	const author = doc.byline ? doc.author.trim() : "";
	const credit = [...new Set([doc.site.trim(), author].filter(Boolean))].join(
		" · ",
	);
	return {
		link,
		author,
		credit,
		footer: [credit, doc.note.trim(), link].filter(Boolean).join("\n"),
	};
}

export function dimensions(doc) {
	const format = formats[doc.mode];
	const width = format.width || doc.width;
	const scale = format.scales?.[doc.quality] || 1;
	return { width, scale };
}

// Measure the same lines shown in the scaled preview, in unscaled print units.
// Mixed-weight inline runs form one band. Keep images and footers together.
export function bandsOf(sheet) {
	const box = sheet.getBoundingClientRect();
	const ratio = box.width / sheet.offsetWidth;
	const bands = [];
	function add(rect) {
		if (!rect.width || !rect.height) return;
		bands.push({
			top: (rect.top - box.top) / ratio,
			bottom: (rect.bottom - box.top) / ratio,
		});
	}
	const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	while (walker.nextNode()) {
		if (!walker.currentNode.textContent.trim()) continue;
		range.selectNodeContents(walker.currentNode);
		for (const rect of range.getClientRects()) add(rect);
	}
	for (const block of sheet.querySelectorAll("img,hr,tr,footer,.print-heading"))
		add(block.getBoundingClientRect());
	return bands;
}

export function paginate(height, bands, mode, width, scale, mobile) {
	const total = Math.max(1, Math.ceil(height));
	const { height: page, top: inset, bottom } = formats.phone;
	const capacity =
		mode === "phone"
			? page - inset - bottom
			: Math.floor(
					Math.min(
						(mobile ? 4096 : 16000) / scale,
						(mobile ? 7500000 : 24000000) / (width * scale ** 2),
					),
				);
	if (total <= capacity) return [{ top: 0, height: total }];
	const gaps = [];
	let edge = 0;
	for (const { top, bottom } of bands
		.filter((b) => b.bottom - b.top < capacity)
		.sort((a, b) => a.top - b.top)) {
		const gap = top - edge;
		if (edge > 0 && gap >= 1) gaps.push({ y: Math.round(edge + gap / 2), gap });
		edge = Math.max(edge, bottom);
	}
	const slices = [];
	for (let start = 0, cursor = 0; start < total; ) {
		let end = Math.min(start + capacity, total);
		if (end < total) {
			const target = Math.min(end, total - Math.min(190, capacity * 0.25));
			let line = 0;
			let paragraph = 0;
			while (cursor < gaps.length && gaps[cursor].y <= target) {
				const { y, gap } = gaps[cursor++];
				if (y <= start) continue;
				line = y;
				if (gap >= 14) paragraph = y;
			}
			if (paragraph > start && paragraph >= target - 90) end = paragraph;
			else if (line > start) end = line;
			else if (gaps[cursor]?.y <= end) end = gaps[cursor++].y;
		}
		slices.push({ top: start, height: end - start });
		start = end;
	}
	return slices;
}

export function filename(title, mode) {
	const name = Array.from(
		title.replace(/[<>:"/\\|?*\s\p{Cc}]+/gu, "-").replace(/^[.-]+|[.-]+$/g, ""),
	)
		.slice(0, 58)
		.join("");
	return `${name || "拾页"}-${formats[mode].label}`;
}
