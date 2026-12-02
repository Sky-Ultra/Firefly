import {
	GifReader,
	GifWriter,
	GifReaderLZWOutputIndexStream,
} from "./vendor/omggif.js";
import { photoLimit } from "./photo-format.js";

function palette(bytes, offset, size) {
	const colors = [];
	for (let i = 0; i < size; i++) {
		const p = offset + i * 3;
		colors.push((bytes[p] << 16) | (bytes[p + 1] << 8) | bytes[p + 2]);
	}
	return colors;
}

function sampleFrame(bytes, frame, reader, width, height) {
	// Every patch samples the same logical screen grid. This keeps overlapping
	// patches and disposal-to-background/previous aligned after resizing.
	const left = Math.ceil((frame.x * width) / reader.width);
	const top = Math.ceil((frame.y * height) / reader.height);
	const right = Math.ceil(((frame.x + frame.width) * width) / reader.width);
	const bottom = Math.ceil(((frame.y + frame.height) * height) / reader.height);
	if (left === right || top === bottom) return null;
	const count = frame.width * frame.height;
	if (count > 50_000_000) throw new Error("GIF 单帧尺寸过大，请先缩小画面。");
	const source = new Uint8Array(count);
	GifReaderLZWOutputIndexStream(bytes, frame.data_offset, source, count);
	const rows = new Uint32Array(frame.height);
	let physicalRow = 0;
	for (const [start, step] of frame.interlaced
		? [
				[0, 8],
				[4, 8],
				[2, 4],
				[1, 2],
			]
		: [[0, 1]]) {
		for (let y = start; y < frame.height; y += step)
			rows[y] = physicalRow++ * frame.width;
	}
	const pixels = new Uint8Array((right - left) * (bottom - top));
	let p = 0;
	for (let y = top; y < bottom; y++) {
		const row = rows[Math.floor((y * reader.height) / height) - frame.y];
		for (let x = left; x < right; x++) {
			pixels[p++] =
				source[row + Math.floor((x * reader.width) / width) - frame.x];
		}
	}
	return { left, top, width: right - left, height: bottom - top, pixels };
}

export function resizeGif(bytes) {
	const reader = new GifReader(bytes);
	const globalPalette =
		bytes[10] & 0x80 ? palette(bytes, 13, 2 << (bytes[10] & 7)) : null;
	const options = { loop: reader.loopCount(), palette: globalPalette };
	if (globalPalette && bytes[11]) options.background = bytes[11];
	const output = new Uint8Array(photoLimit + 1);
	const maxEdge = Math.max(reader.width, reader.height);
	let edge = Math.min(maxEdge, 2400);
	while (edge >= 1) {
		const width = Math.max(1, Math.round((reader.width * edge) / maxEdge));
		const height = Math.max(1, Math.round((reader.height * edge) / maxEdge));
		const writer = new GifWriter(output, width, height, options);
		for (let i = 0; i < reader.numFrames(); i++) {
			const frame = reader.frameInfo(i);
			if (
				!frame.palette_size ||
				frame.x + frame.width > reader.width ||
				frame.y + frame.height > reader.height
			)
				throw new Error("GIF 帧数据无效。");
			const patch = sampleFrame(bytes, frame, reader, width, height);
			if (patch) {
				writer.addFrame(
					patch.left,
					patch.top,
					patch.width,
					patch.height,
					patch.pixels,
					{
						delay: frame.delay,
						disposal: frame.disposal,
						transparent: frame.transparent_index,
						palette: frame.has_local_palette
							? palette(bytes, frame.palette_offset, frame.palette_size)
							: undefined,
					},
				);
			} else {
				// The source patch falls between samples. Keep its time without changing any pixels.
				writer.addFrame(0, 0, 1, 1, [0], {
					delay: frame.delay,
					disposal: 1,
					transparent: 0,
					palette: [0, 0],
				});
			}
			if (writer.getOutputBufferPosition() >= photoLimit) break;
		}
		const size = writer.end();
		if (size <= photoLimit) return output.slice(0, size);
		if (edge === 1) break;
		edge = Math.max(
			1,
			Math.floor(edge * Math.min(0.72, Math.sqrt(photoLimit / bytes.length))),
		);
	}
	throw new Error("GIF 帧数过多，完整动画超过 1.5 MB，请缩短动画后再试。");
}
