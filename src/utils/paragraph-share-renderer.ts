import QRCode from "qrcode";
import type { Passage } from "./paragraph-selection";
import { passageLines, passagePages } from "./paragraph-share-layout";

interface Options {
	passage: Passage;
	title: string;
	author: string;
	pubDate: string;
	siteTitle: string;
	url: string;
	cover: string | null;
	fontSize: number;
	signal: AbortSignal;
}

const width = 420;
const pad = 28;
const textWidth = width - 2 * pad;
const scale = 3;
const sans = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
const headingFont = `bold 21px ${sans}`;

function drawLine(
	ctx: CanvasRenderingContext2D,
	row: Passage,
	y: number,
	height: number,
) {
	let x = pad;
	// The nearest context is a soft gray. Fade the outer lines into the paper,
	// keeping the selection opaque even when it starts or ends mid-line.
	function context(text: string, preceding: boolean) {
		if (!text) return;
		const length = ctx.measureText(text).width;
		const inline = !!row.selected;
		const fade = inline
			? ctx.createLinearGradient(x, y, x + length, y)
			: ctx.createLinearGradient(x, y - height / 2, x, y + height / 2);
		const near = inline ? "#17191e42" : "#17191e31";
		const far = inline ? "#17191e21" : "#17191e03";
		fade.addColorStop(0, preceding ? far : near);
		fade.addColorStop(1, preceding ? near : far);
		ctx.fillStyle = fade;
		ctx.fillText(text, x, y);
		x += length;
	}
	context(row.before, true);
	ctx.fillStyle = "#141519";
	ctx.fillText(row.selected, x, y);
	x += ctx.measureText(row.selected).width;
	context(row.after, false);
}

async function coverImage(src: string, signal: AbortSignal) {
	const image = new Image();
	image.crossOrigin = "anonymous";
	image.src = src;
	const cancel = () => image.removeAttribute("src");
	signal.addEventListener("abort", cancel, { once: true });
	try {
		await image.decode();
		return image;
	} finally {
		signal.removeEventListener("abort", cancel);
	}
}

export async function renderPassage(options: Options): Promise<Blob[]> {
	const { title, passage, author, siteTitle, pubDate, fontSize, signal } =
		options;
	signal.throwIfAborted();
	const canvas = document.createElement("canvas");
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	const picture = options.cover
		? await coverImage(options.cover, signal)
		: null;
	const qr = await QRCode.toCanvas(options.url, {
		width: 68 * scale,
		margin: 2,
		color: { dark: "#21242b" },
	});
	signal.throwIfAborted();
	const measure = (text: string) => ctx.measureText(text).width;
	const bodyFont = `${fontSize}px Georgia, "Songti SC", "Noto Serif CJK SC", SimSun, serif`;
	ctx.font = headingFont;
	const heading = passageLines(
		{ before: "", selected: title, after: "" },
		textWidth,
		measure,
	);
	ctx.font = bodyFont;
	const lines = passageLines(passage, textWidth, measure);
	const lineHeight = Math.round(fontSize * 1.72);
	const pages = passagePages(lines, Math.floor(720 / lineHeight));
	const coverHeight = picture ? 166 : 0;
	const bodyTop = coverHeight + 24 + heading.length * 30 + 24;
	const images: Blob[] = [];
	try {
		canvas.width = width * scale;
		for (const [index, page] of pages.entries()) {
			signal.throwIfAborted();
			const bodyHeight = Math.max(112, page.length * lineHeight);
			const rule = bodyTop + bodyHeight + 28;
			canvas.height = (rule + 99) * scale;
			ctx.scale(scale, scale);
			ctx.textBaseline = "middle";
			ctx.fillStyle = "#fff";
			ctx.fillRect(0, 0, width, canvas.height / scale);
			if (picture) {
				const ratio = Math.max(
					width / picture.width,
					coverHeight / picture.height,
				);
				const w = width / ratio;
				const h = coverHeight / ratio;
				ctx.drawImage(
					picture,
					(picture.width - w) / 2,
					(picture.height - h) / 2,
					w,
					h,
					0,
					0,
					width,
					coverHeight,
				);
			}
			ctx.fillStyle = "#191b21";
			ctx.font = headingFont;
			heading.forEach((row, i) => {
				ctx.fillText(row.selected, pad, coverHeight + 39 + i * 30);
			});
			ctx.font = bodyFont;
			const firstY =
				bodyTop + (bodyHeight - (page.length - 1) * lineHeight) / 2;
			page.forEach((row, i) => {
				drawLine(ctx, row, firstY + i * lineHeight, lineHeight);
			});

			ctx.fillStyle = "#e6e7ea";
			ctx.fillRect(pad, rule, textWidth, 1);
			ctx.fillStyle = "#313640";
			ctx.font = `600 15px ${sans}`;
			ctx.fillText(author || siteTitle, pad, rule + 38, textWidth - 85);
			ctx.font = `13px ${sans}`;
			ctx.fillStyle = "#6e7380";
			const pageNumber =
				pages.length > 1 ? `${index + 1} / ${pages.length}` : "";
			ctx.fillText(
				[pubDate, pageNumber].filter(Boolean).join("   ·   "),
				pad,
				rule + 61,
			);
			ctx.drawImage(qr, width - pad - 68, rule + 15, 68, 68);
			images.push(
				await new Promise<Blob>((resolve, reject) => {
					canvas.toBlob(
						(blob) =>
							blob ? resolve(blob) : reject(new Error("PNG export failed")),
						"image/png",
					);
				}),
			);
		}
		return images;
	} finally {
		canvas.width = canvas.height = 0;
	}
}
