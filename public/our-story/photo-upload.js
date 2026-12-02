import { inspectPhoto, photoFormatError, photoLimit } from "./photo-format.js";

function encodeBase64(bytes) {
	// Bound each spread to the argument limit on mobile browsers.
	let binary = "";
	for (let i = 0; i < bytes.length; i += 8192)
		binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
	return btoa(binary);
}

function compressAnimation(bytes, mime) {
	return new Promise((resolve, reject) => {
		const worker = new Worker(new URL("./photo-worker.js", import.meta.url), {
			type: "module",
		});
		const timeout = setTimeout(() => {
			worker.terminate();
			reject(new Error("动画处理时间过长，请先缩小画面或缩短动画。"));
		}, 120_000);
		function finish() {
			clearTimeout(timeout);
			worker.terminate();
		}
		worker.onerror = () => {
			finish();
			reject(new Error("无法处理动画，请重新选择文件或导出为 GIF 后再试。"));
		};
		worker.onmessage = ({ data }) => {
			finish();
			if (data.error) reject(new Error(data.error));
			else resolve(data.bytes);
		};
		worker.postMessage({ buffer: bytes.buffer, mime }, [bytes.buffer]);
	});
}

async function compressStill(file) {
	const url = URL.createObjectURL(file);
	const image = new Image();
	const canvas = document.createElement("canvas");
	try {
		image.src = url;
		try {
			await image.decode();
		} catch {
			throw new Error("当前浏览器无法解码这张图片，请重新导出后再试。");
		}
		const longest = Math.max(image.naturalWidth, image.naturalHeight);
		const ctx = canvas.getContext("2d");
		if (!ctx || !longest) throw new Error("无法读取图片尺寸。");
		let edge = Math.min(longest, 3000);
		while (edge >= 1) {
			canvas.width = Math.max(
				1,
				Math.round((image.naturalWidth * edge) / longest),
			);
			canvas.height = Math.max(
				1,
				Math.round((image.naturalHeight * edge) / longest),
			);
			ctx.imageSmoothingQuality = "high";
			ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
			for (const quality of [0.88, 0.74, 0.56]) {
				const blob = await new Promise((resolve) =>
					canvas.toBlob(resolve, "image/webp", quality),
				);
				if (!blob) throw new Error("浏览器无法生成图片，请先缩小原图。");
				if (blob.size <= photoLimit)
					return new Uint8Array(await blob.arrayBuffer());
				// Some browsers return lossless PNG for an unsupported encoder.
				if (blob.type === "image/png") break;
			}
			if (edge === 1) break;
			edge = Math.max(1, Math.floor(edge * 0.7));
		}
		throw new Error("无法将图片压缩至 1.5 MB。");
	} finally {
		canvas.width = canvas.height = 0;
		URL.revokeObjectURL(url);
	}
}

export async function photoData(file) {
	if (!file?.size) throw new Error(photoFormatError);
	if (file.size > 64 * 1024 * 1024)
		throw new Error("原图超过 64 MiB，请先缩小图片或缩短动画。");
	const bytes = new Uint8Array(await file.arrayBuffer());
	const info = inspectPhoto(bytes);
	if (!info) throw new Error(photoFormatError);
	if (bytes.length <= photoLimit) return encodeBase64(bytes);
	if (info.mime === "image/gif" || info.animated)
		return encodeBase64(await compressAnimation(bytes, info.mime));
	const compressed = await compressStill(file.slice(0, file.size, info.mime));
	return encodeBase64(compressed);
}
