export const ARTICLE_WIDTHS = [480, 600, 760] as const;
export const ARTICLE_FONT_SIZES = [
	12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22,
] as const;
export const DEFAULT_ARTICLE_SHARE = { width: 600, fontSize: 18 } as const;
export const PHONE_ARTICLE_SHARE = {
	width: 360,
	height: 780,
	top: 28,
	bottom: 50,
	fontSize: 17,
} as const;
export { ARTICLE_FONT_SIZES as PHONE_FONT_SIZES };
export const ARTICLE_RESOLUTIONS = ["low", "high", "ultra"] as const;
export type ArticleResolution = (typeof ARTICLE_RESOLUTIONS)[number];
export type ArticleSlice = { top: number; height: number };
export type ArticleBand = { top: number; bottom: number };

/** Physical pixels change independently of the text layout. */
export function articlePixels(
	phone: boolean,
	width: number,
	resolution: ArticleResolution,
): { width: number; height: number | null; scale: number } {
	const scale = phone
		? { low: 2, high: 3, ultra: 5 }[resolution]
		: { low: 1, high: 2, ultra: 4 }[resolution];
	return {
		width: (phone ? PHONE_ARTICLE_SHARE.width : width) * scale,
		height: phone ? PHONE_ARTICLE_SHARE.height * scale : null,
		scale,
	};
}

export interface ArticleShareVisibility {
	showLink: boolean;
	showAuthorDate: boolean;
}

/** An omitted element contributes neither text nor an empty metadata/footer block. */
export function getArticleShareMetadata(
	options: ArticleShareVisibility & {
		siteTitle: string;
		author: string;
		date: string;
		url: string;
	},
): { meta: string; footer: string } {
	const byline = [
		...new Set([options.siteTitle, options.author].filter(Boolean)),
	].join(" · ");
	return {
		meta: options.showAuthorDate ? `${byline} · ${options.date}` : "",
		footer: [
			options.showAuthorDate ? byline : "",
			options.showLink ? options.url : "",
		]
			.filter(Boolean)
			.join("\n"),
	};
}

/** Limit both the longest canvas edge and the pixel area at the chosen scale. */
export function planArticleSlices(
	width: number,
	height: number,
	mobile: boolean,
	breaks: readonly number[] = [],
	scale = 2,
): ArticleSlice[] {
	if (
		!Number.isFinite(width) ||
		!Number.isFinite(height) ||
		width <= 0 ||
		height <= 0 ||
		!Number.isFinite(scale) ||
		scale <= 0
	)
		throw new Error("Invalid article dimensions");
	const limit = Math.floor(
		Math.min(
			(mobile ? 4096 : 16000) / scale,
			(mobile ? 7_500_000 : 24_000_000) / (width * scale ** 2),
		),
	);
	if (limit < 1) throw new Error("Invalid article dimensions");
	const result: ArticleSlice[] = [];
	for (let top = 0; top < Math.ceil(height); ) {
		let end = Math.min(top + limit, Math.ceil(height));
		if (end < height) {
			const candidates = breaks.filter(
				(point) => point > top + limit * 0.55 && point <= end,
			);
			if (candidates.length) end = Math.floor(Math.max(...candidates));
		}
		result.push({ top, height: end - top });
		top = end;
	}
	return result;
}

/** Merge overlapping inline runs, including highlights and mixed font sizes.
 * Only break in the whitespace between complete lines or illustrations. */
export function planPhonePages(
	height: number,
	bands: ArticleBand[],
): ArticleSlice[] {
	const { height: pageHeight, top: inset, bottom } = PHONE_ARTICLE_SHARE;
	const capacity = pageHeight - inset - bottom;
	const gaps: { y: number; space: number }[] = [];
	let edge = 0;
	for (const band of bands.sort((a, b) => a.top - b.top)) {
		const space = band.top - edge;
		if (edge > 0 && space >= 1)
			gaps.push({ y: Math.round(edge + space / 2), space });
		edge = Math.max(edge, band.bottom);
	}
	const result: ArticleSlice[] = [];
	const total = Math.ceil(height);
	let next = 0;
	for (let top = 0; top < total; ) {
		let end = Math.min(top + capacity, total);
		if (end < total) {
			let line = 0;
			let paragraph = 0;
			// Prefer a nearby paragraph break. Balance a very short final page.
			const target = Math.min(end, total - Math.round(capacity * 0.27));
			while (next < gaps.length && gaps[next].y <= target) {
				const { y, space } = gaps[next++];
				if (y <= top) continue;
				line = y;
				if (space >= 16) paragraph = y;
			}
			if (paragraph >= target - 90) end = paragraph;
			else if (line > top) end = line;
			else if (next < gaps.length && gaps[next].y <= end) end = gaps[next++].y;
		}
		result.push({ top, height: end - top });
		top = end;
	}
	return result;
}
