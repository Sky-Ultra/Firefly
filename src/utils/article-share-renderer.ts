import {
	type ArticleBand,
	type ArticleResolution,
	type ArticleShareVisibility,
	articlePixels,
	getArticleShareMetadata,
	PHONE_ARTICLE_SHARE,
	planArticleSlices,
	planPhonePages,
} from "./article-share-layout";
import "@/styles/article-share.css";

export interface ArticleShareOptions extends ArticleShareVisibility {
	title: string;
	description: string;
	author: string;
	date: string;
	siteTitle: string;
	url: string;
	cover: string | null;
	width: number;
	fontSize: number;
	phone: boolean;
	resolution: ArticleResolution;
	color: string;
	english: boolean;
	signal: AbortSignal;
	progress: (message: string) => void;
}

export interface ArticleImage {
	blob: Blob;
	width: number;
	height: number;
}

function measureLines(sheet: HTMLElement): ArticleBand[] {
	const origin = sheet.getBoundingClientRect().top;
	const bands: ArticleBand[] = [];
	const add = (rect: DOMRect) => {
		if (rect.width && rect.height)
			bands.push({ top: rect.top - origin, bottom: rect.bottom - origin });
	};
	const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
	const range = document.createRange();
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (!node.textContent?.trim()) continue;
		range.selectNodeContents(node);
		for (const rect of range.getClientRects()) add(rect);
	}
	for (const block of sheet.querySelectorAll(
		"img, svg, hr, .katex, .article-export-footer",
	))
		add(block.getBoundingClientRect());
	return bands;
}

function textElement(
	tag: string,
	text: string,
	className: string,
): HTMLElement {
	const element = document.createElement(tag);
	element.textContent = text;
	element.className = className;
	return element;
}

export async function renderArticleShare(
	options: ArticleShareOptions,
): Promise<ArticleImage[]> {
	const { signal, english, phone } = options;
	const width = phone ? PHONE_ARTICLE_SHARE.width : options.width;
	const pixels = articlePixels(phone, width, options.resolution);
	const metadata = getArticleShareMetadata(options);
	const say = (zh: string, en: string) => options.progress(english ? en : zh);
	const source = Array.from(
		document.querySelectorAll<HTMLElement>(
			"[data-reading-body] .markdown-content",
		),
	).find(
		(node) =>
			node.getClientRects().length > 0 &&
			getComputedStyle(node).visibility !== "hidden",
	);
	if (!source)
		throw new Error(
			english
				? "The article is not available. Unlock it before sharing."
				: "未找到可阅读的正文，请先解锁文章再分享。",
		);
	const stage = document.createElement("div");
	stage.className = "article-export-stage";
	stage.setAttribute("aria-hidden", "true");
	stage.inert = true;
	const viewport = document.createElement("div");
	viewport.className = "article-export-viewport";
	viewport.style.width = `${width}px`;
	stage.append(viewport);
	const crop = document.createElement("div");
	crop.className = "article-export-crop";
	viewport.append(crop);
	if (phone) {
		viewport.classList.add("article-export-phone");
		viewport.style.height = `${PHONE_ARTICLE_SHARE.height}px`;
		crop.style.marginTop = `${PHONE_ARTICLE_SHARE.top}px`;
	}
	const sheet = document.createElement("article");
	sheet.className = "article-export";
	sheet.lang = english ? "en" : "zh-CN";
	sheet.style.setProperty("--export-font-size", `${options.fontSize}px`);
	sheet.style.setProperty("--export-color", options.color);
	sheet.style.fontFamily = getComputedStyle(source).fontFamily;
	crop.append(sheet);
	try {
		signal.throwIfAborted();
		say("准备正文与图片…", "Preparing article and images…");
		if (options.cover) {
			const cover = document.createElement("img");
			cover.src = new URL(options.cover, location.href).href;
			cover.alt = "";
			cover.className = "article-export-cover";
			sheet.append(cover);
		}
		const content = document.createElement("div");
		content.className = "article-export-content";
		if (metadata.meta)
			content.append(textElement("p", metadata.meta, "article-export-meta"));
		content.append(textElement("h1", options.title, "article-export-title"));
		if (options.description)
			content.append(
				textElement("p", options.description, "article-export-description"),
			);
		const body = source.cloneNode(true) as HTMLElement;
		body.className = "custom-md article-export-body";
		body
			.querySelectorAll(
				"script, .anchor, button, .mermaid-toolbar, .plantuml-toolbar, .copy-button",
			)
			.forEach((node) => {
				node.remove();
			});
		body.querySelectorAll("[id]").forEach((node) => {
			node.removeAttribute("id");
		});
		body.querySelectorAll("details").forEach((node) => {
			node.open = true;
		});
		body.querySelectorAll("iframe, video, audio").forEach((node) => {
			const label = english
				? "Embedded media: open the original article to view."
				: "嵌入媒体：请前往原文查看。";
			node.replaceWith(textElement("p", label, "article-export-media-note"));
		});
		for (const image of body.querySelectorAll("img")) {
			image.src = new URL(
				image.currentSrc || image.getAttribute("src") || "",
				location.href,
			).href;
			image.removeAttribute("srcset");
			image.removeAttribute("sizes");
			image.loading = "eager";
		}
		content.append(body);
		if (metadata.footer)
			content.append(
				textElement("p", metadata.footer, "article-export-footer"),
			);
		sheet.append(content);
		document.body.append(stage);
		await document.fonts.ready;
		signal.throwIfAborted();
		// Fail explicitly, rather than silently exporting blank image placeholders.
		const assets = new Map<string, Promise<string>>();
		const fetchAsset = (url: string): Promise<string> => {
			if (url.startsWith("data:")) return Promise.resolve(url);
			const existing = assets.get(url);
			if (existing) return existing;
			const request = (async () => {
				const response = await fetch(url, {
					signal,
					mode: "cors",
					cache: "force-cache",
				});
				if (!response.ok)
					throw new Error(
						english
							? "An article image could not be loaded. Please retry."
							: "正文中有图片加载失败，请稍后重试。",
					);
				const blob = await response.blob();
				return await new Promise<string>((resolve, reject) => {
					const reader = new FileReader();
					reader.onload = () => resolve(String(reader.result));
					reader.onerror = () => reject(new Error("Image read failed"));
					reader.readAsDataURL(blob);
				});
			})();
			assets.set(url, request);
			return request;
		};
		await Promise.all(
			Array.from(sheet.querySelectorAll("img"), async (image) => {
				image.src = await fetchAsset(image.src);
				await image.decode();
			}),
		);
		signal.throwIfAborted();
		// A clone's SVG retains the already rendered diagram; it is never re-executed.
		const totalHeight = Math.ceil(sheet.getBoundingClientRect().height);
		if (!totalHeight || totalHeight > 150_000)
			throw new Error(
				english
					? "This article is too large to export safely on this device."
					: "文章过长，超出当前设备的安全导出范围。",
			);
		const mobile = window.matchMedia("(pointer: coarse)").matches;
		const origin = sheet.getBoundingClientRect().top;
		const slices = phone
			? planPhonePages(totalHeight, measureLines(sheet))
			: planArticleSlices(
					width,
					totalHeight,
					mobile,
					Array.from(
						body.querySelectorAll(
							"p, h1, h2, h3, h4, li, pre, table, figure, blockquote, hr",
						),
						(node) =>
							Math.ceil(node.getBoundingClientRect().bottom - origin + 8),
					),
					pixels.scale,
				);
		const { domToBlob, domToForeignObjectSvg } = await import(
			"modern-screenshot"
		);
		const renderOptions = {
			width,
			scale: pixels.scale,
			maximumCanvasSize: mobile ? 4096 : 16000,
			type: "image/png",
			backgroundColor: "#ffffff",
			timeout: 30000,
			style: { position: "relative", left: "0", top: "0", margin: "0" },
			fetchFn: fetchAsset,
		};
		// A long post can fill dozens of phone screens. Embed its fonts and
		// images once, then rasterize only the visible window for each PNG.
		let snapshot: HTMLElement | SVGElement = viewport;
		if (phone) {
			if (slices.length > 1)
				viewport.append(textElement("div", "", "article-export-number"));
			snapshot = await domToForeignObjectSvg(viewport, {
				...renderOptions,
				height: PHONE_ARTICLE_SHARE.height,
			});
		}
		const frame = snapshot.querySelector<HTMLElement>(".article-export-crop");
		const article = snapshot.querySelector<HTMLElement>(".article-export");
		if (!frame || !article)
			throw new Error(
				english ? "Couldn’t prepare the article." : "正文排版失败，请重试。",
			);
		const number = snapshot.querySelector<HTMLElement>(
			".article-export-number",
		);
		const results: ArticleImage[] = [];
		for (let index = 0; index < slices.length; index++) {
			signal.throwIfAborted();
			say(
				`正在生成高清长图 ${index + 1}/${slices.length}…`,
				`Rendering image ${index + 1}/${slices.length}…`,
			);
			const slice = slices[index];
			const height = phone ? PHONE_ARTICLE_SHARE.height : slice.height;
			if (number) number.textContent = `${index + 1} / ${slices.length}`;
			frame.style.height = `${slice.height}px`;
			article.style.transform = `translateY(-${slice.top}px)`;
			const blob = await domToBlob(snapshot, { ...renderOptions, height });
			signal.throwIfAborted();
			if (!blob.size)
				throw new Error(
					english
						? "The image is empty. Please retry."
						: "图片生成失败，请重试。",
				);
			results.push({
				blob,
				width: pixels.width,
				height: height * pixels.scale,
			});
			// Yield between sections so controls, cancellation and progress can update.
			await new Promise<void>((resolve) =>
				requestAnimationFrame(() => resolve()),
			);
		}
		return results;
	} finally {
		stage.remove();
	}
}
