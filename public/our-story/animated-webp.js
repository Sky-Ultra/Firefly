import { photoLimit } from "./photo-format.js";

const fallback = "当前浏览器无法完整压缩此动画，请导出为 GIF 后再上传。";
const fourCC = (text) => Uint8Array.from(text, (c) => c.charCodeAt(0));

function uintLE(value, length) {
	const bytes = new Uint8Array(length);
	for (let i = 0; i < length; i++) bytes[i] = value >>> (8 * i);
	return bytes;
}

function chunk(type, parts) {
	const payload = new Blob(parts);
	return new Blob([
		fourCC(type),
		uintLE(payload.size, 4),
		payload,
		new Uint8Array(payload.size % 2),
	]);
}

// A frame's nested bitstream contains optional ALPH followed by VP8 or VP8L.
// VP8X, RIFF and metadata from the separately encoded still belong outside ANMF.
async function frameChunk(canvas, duration) {
	const still = await canvas.convertToBlob({
		type: "image/webp",
		quality: 0.8,
	});
	if (still.type !== "image/webp") throw new Error(fallback);
	const bytes = new Uint8Array(await still.arrayBuffer());
	const view = new DataView(bytes.buffer);
	const parts = [
		new Uint8Array(6),
		uintLE(canvas.width - 1, 3),
		uintLE(canvas.height - 1, 3),
		uintLE(duration, 3),
		Uint8Array.of(2),
	]; // Replace the whole frame, including alpha.
	let hasPixels = false;
	for (let p = 12; p + 8 <= bytes.length; ) {
		const type = String.fromCharCode(...bytes.subarray(p, p + 4));
		const size = view.getUint32(p + 4, true);
		const end = p + 8 + size + (size % 2);
		if (end > bytes.length) throw new Error(fallback);
		if (type === "VP8 " || type === "VP8L") hasPixels = true;
		if (type === "ALPH" || type === "VP8 " || type === "VP8L")
			parts.push(bytes.subarray(p, end));
		p = end;
	}
	if (!hasPixels) throw new Error(fallback);
	return chunk("ANMF", parts);
}

// Browsers may clamp very short delays for playback. Use original metadata
// when present to preserve authored timing and play count in the WebP container.
function timing(bytes, type) {
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const durations = [];
	let plays;
	if (type === "image/png") {
		for (let p = 8; p + 12 <= bytes.length; ) {
			const size = view.getUint32(p),
				tag = view.getUint32(p + 4);
			if (tag === 0x6163544c && size === 8) plays = view.getUint32(p + 12);
			if (tag === 0x6663544c && size === 26)
				durations.push(
					(1000 * view.getUint16(p + 28)) / (view.getUint16(p + 30) || 100),
				);
			p += size + 12;
		}
	} else if (type === "image/webp") {
		for (let p = 12; p + 8 <= bytes.length; ) {
			const size = view.getUint32(p + 4, true),
				tag = view.getUint32(p);
			if (tag === 0x414e494d && size === 6)
				plays = view.getUint16(p + 12, true);
			if (tag === 0x414e4d46 && size >= 16)
				durations.push(
					bytes[p + 20] | (bytes[p + 21] << 8) | (bytes[p + 22] << 16),
				);
			p += 8 + size + (size % 2);
		}
	}
	return { plays, durations };
}

export async function compressAnimatedWebp(bytes, type) {
	if (
		typeof ImageDecoder !== "function" ||
		typeof OffscreenCanvas !== "function" ||
		!(await ImageDecoder.isTypeSupported(type))
	)
		throw new Error(fallback);
	const decoder = new ImageDecoder({
		data: bytes,
		type,
		preferAnimation: true,
	});
	try {
		await decoder.tracks.ready;
		const track = decoder.tracks.selectedTrack;
		const {
			durations,
			plays = track?.repetitionCount === Infinity
				? 0
				: track?.repetitionCount + 1,
		} = timing(bytes, type);
		if (
			!track?.animated ||
			track.frameCount < 2 ||
			(durations.length && durations.length !== track.frameCount) ||
			!Number.isInteger(plays) ||
			plays < 0 ||
			plays > 65535
		)
			throw new Error(fallback);
		const first = (await decoder.decode({ frameIndex: 0 })).image;
		const width = first.displayWidth,
			height = first.displayHeight;
		first.close();
		const longest = Math.max(width, height);
		let edge = Math.min(1800, longest);
		while (edge >= 1) {
			const canvas = new OffscreenCanvas(
				Math.max(1, Math.round((edge * width) / longest)),
				Math.max(1, Math.round((edge * height) / longest)),
			);
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error(fallback);
			ctx.globalCompositeOperation = "copy";
			ctx.imageSmoothingQuality = "high";
			const header = chunk("VP8X", [
				Uint8Array.of(0x12, 0, 0, 0),
				uintLE(canvas.width - 1, 3),
				uintLE(canvas.height - 1, 3),
			]);
			const anim = chunk("ANIM", [new Uint8Array(4), uintLE(plays, 2)]);
			const frames = [];
			let size = 12 + header.size + anim.size,
				elapsed = 0;
			for (let i = 0; i < track.frameCount; i++) {
				const { image } = await decoder.decode({ frameIndex: i });
				let duration;
				try {
					const ms =
						durations[i] ??
						(image.duration == null ? NaN : image.duration / 1000);
					duration = Math.round(elapsed + ms) - Math.round(elapsed);
					elapsed += ms;
					if (
						!Number.isInteger(duration) ||
						duration < 0 ||
						duration > 0xffffff
					)
						throw new Error(fallback);
					ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
				} finally {
					image.close();
				}
				const frame = await frameChunk(canvas, duration);
				size += frame.size;
				if (size > photoLimit) break;
				frames.push(frame);
			}
			canvas.width = canvas.height = 1;
			if (frames.length === track.frameCount) {
				const riff = chunk("RIFF", [fourCC("WEBP"), header, anim, ...frames]);
				return new Uint8Array(await riff.arrayBuffer());
			}
			if (edge === 1) break;
			edge = Math.max(1, Math.floor(edge * 0.7));
		}
		throw new Error("完整动画超过 1.5 MB，请缩短动画后重试。");
	} finally {
		decoder.close();
	}
}
