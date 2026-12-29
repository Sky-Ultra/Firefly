import { Zip, ZipPassThrough } from "fflate";
import { domToBlob } from "modern-screenshot";
import { dimensions, filename, formats } from "./layout.js";
import printCSS from "./print.css?inline";

// Embed only local cover/portrait resources. The editor already supplies the
// user's images as data URLs, and the document never supplies a fetch target.
async function embed(img, signal) {
	if (img.src.startsWith("data:image/")) return;
	const url = new URL(img.src);
	if (url.origin !== location.origin) throw new Error("仅允许使用本地图片。");
	const response = await fetch(url, {
		signal,
		cache: "force-cache",
		redirect: "error",
	});
	if (!response.ok) throw new Error("图片加载失败，请更换图片后重试。");
	const blob = await response.blob();
	if (!blob.type.startsWith("image/")) throw new Error("无法识别图片。");
	img.src = await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = () => reject(new Error("无法读取图片。"));
		reader.readAsDataURL(blob);
	});
}

function snapshotOf(frame, width) {
	const ns = "http://www.w3.org/2000/svg";
	const snapshot = document.createElementNS(ns, "svg");
	const styles = document.createElementNS(ns, "style");
	styles.textContent = printCSS;
	const content = document.createElementNS(ns, "foreignObject");
	snapshot.setAttribute("width", String(width));
	content.setAttribute("width", "100%");
	content.setAttribute("height", "100%");
	content.append(frame.cloneNode(true));
	snapshot.append(styles, content);
	return snapshot;
}

export function download(blob, name) {
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	document.body.append(link);
	link.click();
	link.remove();
	setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export async function exportPages({
	frame,
	doc,
	slices,
	current,
	signal,
	progress,
}) {
	const { width, scale } = dimensions(doc);
	const phone = doc.mode === "phone";
	const base = filename(doc.title, doc.mode);
	const total = slices.length;
	const indexes = current == null ? slices.map((_, i) => i) : [current];
	const options = {
		width,
		scale,
		type: "image/png",
		font: false,
		timeout: 30000,
		maximumCanvasSize: 16000,
		backgroundColor: doc.paper,
	};
	await document.fonts.ready;
	await Promise.all(
		Array.from(frame.querySelectorAll("img"), (img) => img.decode()),
	);
	signal.throwIfAborted();
	// Freeze the complete page just once. No preview zoom, UI glass or animations
	// go into the PNG, even when the user turns pages while the ZIP is being made.
	const snapshot = snapshotOf(frame, width);
	const page = snapshot.querySelector(".print-frame");
	const crop = page.querySelector(".print-clip");
	const sheet = page.querySelector(".print-sheet");
	const number = page.querySelector(".print-number");
	await Promise.all(
		Array.from(sheet.querySelectorAll("img"), (img) => embed(img, signal)),
	);
	const parts = [];
	const zip =
		indexes.length > 1
			? new Zip((error, data) => {
					if (error) throw error;
					parts.push(new Blob([data]));
				})
			: null;
	try {
		for (const i of indexes) {
			signal.throwIfAborted();
			progress(`正在生成 ${i + 1} / ${total}`);
			const slice = slices[i];
			const height = phone ? formats.phone.height : slice.height;
			snapshot.setAttribute("height", String(height));
			snapshot.setAttribute("viewBox", `0 0 ${width} ${height}`);
			page.style.height = `${height}px`;
			crop.style.height = `${slice.height}px`;
			sheet.style.transform = `translateY(-${slice.top}px)`;
			if (number) number.textContent = `${i + 1} / ${total}`;
			const png = await domToBlob(snapshot, { ...options, height });
			signal.throwIfAborted();
			if (!png.size) throw new Error("生成失败，请降低分辨率再试。");
			const suffix =
				total === 1
					? ""
					: `-${String(i + 1).padStart(Math.max(2, String(total).length), "0")}`;
			const name = `${base + suffix}.png`;
			if (!zip) return download(png, name);
			const entry = new ZipPassThrough(name);
			zip.add(entry);
			entry.push(new Uint8Array(await png.arrayBuffer()), true);
			await new Promise((resolve) => requestAnimationFrame(resolve));
		}
		signal.throwIfAborted();
		zip.end();
		download(new Blob(parts, { type: "application/zip" }), `${base}.zip`);
	} finally {
		zip?.terminate();
	}
}
