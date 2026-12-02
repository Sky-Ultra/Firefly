export const photoLimit = 1_500_000;
export const photoBase64Limit = Math.ceil(photoLimit / 3) * 4;
export const photoAccept =
	"image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,.bmp";
export const photoHint =
	"支持 JPEG、PNG、WebP、GIF、AVIF 和 BMP。1.5 MB 及以内保留原图，较大的图片在本机压缩，动图保留动画。原图最大 64 MiB。";
export const photoFormatError =
	"请选择有效的 JPEG、PNG、WebP、GIF、AVIF 或 BMP 图片。";

const ascii = (bytes, p, n) => String.fromCharCode(...bytes.subarray(p, p + n));

// Inspect the uploaded container itself. The client-supplied MIME and filename are optional hints.
export function inspectPhoto(bytes) {
	if (bytes.length < 24) return null;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	const u32 = (p, le = false) => view.getUint32(p, le);
	const header = ascii(bytes, 0, 6);
	if (header === "GIF87a" || header === "GIF89a") {
		if (!view.getUint16(6, true) || !view.getUint16(8, true)) return null;
		let p = 13 + paletteSize(bytes[10]);
		let frames = 0;
		while (p < bytes.length) {
			const marker = bytes[p++];
			if (marker === 0x3b)
				return frames ? { mime: "image/gif", animated: frames > 1 } : null;
			if (marker === 0x2c) {
				if (
					p + 9 > bytes.length ||
					!view.getUint16(p + 4, true) ||
					!view.getUint16(p + 6, true) ||
					!((bytes[10] | bytes[p + 8]) & 0x80)
				)
					return null;
				p += 9 + paletteSize(bytes[p + 8]);
				if (!(bytes[p] >= 2 && bytes[p] <= 8) || !bytes[p + 1]) return null;
				p++;
				frames++;
			} else if (marker === 0x21) {
				p++; // Extension label. Both its header and data are length-prefixed subblocks.
			} else return null;
			while (p < bytes.length && bytes[p]) p += 1 + bytes[p];
			p++;
		}
		return null;
	}
	if (
		bytes[0] === 0xff &&
		bytes[1] === 0xd8 &&
		bytes[2] === 0xff &&
		bytes.at(-2) === 0xff &&
		bytes.at(-1) === 0xd9
	) {
		let p = 2,
			hasFrame = false;
		while (bytes[p] === 0xff) {
			while (bytes[p] === 0xff) p++;
			const marker = bytes[p++];
			if (p + 2 > bytes.length) break;
			const length = view.getUint16(p);
			if (length < 2 || p + length > bytes.length) break;
			if (marker === 0xda)
				return hasFrame && length >= 6 ? { mime: "image/jpeg" } : null;
			// SOF markers, excluding Huffman tables, arithmetic conditioning and JPG.
			if (
				marker >= 0xc0 &&
				marker <= 0xcf &&
				![0xc4, 0xc8, 0xcc].includes(marker)
			) {
				if (length < 8 || !view.getUint16(p + 5)) return null;
				hasFrame = true;
			}
			p += length;
		}
		return null;
	}
	if (
		u32(0) === 0x89504e47 &&
		u32(4) === 0x0d0a1a0a &&
		u32(8) === 13 &&
		ascii(bytes, 12, 4) === "IHDR" &&
		u32(16) &&
		u32(20)
	) {
		let animated = false,
			image = false;
		for (let p = 8; p + 12 <= bytes.length; ) {
			const length = u32(p),
				type = ascii(bytes, p + 4, 4);
			p += length + 12;
			if (p > bytes.length) return null;
			if (type === "acTL") animated = true;
			if (type === "IDAT" && length) image = true;
			if (type === "IEND")
				return image && length === 0 ? { mime: "image/png", animated } : null;
		}
		return null;
	}
	if (
		header.startsWith("RIFF") &&
		ascii(bytes, 8, 4) === "WEBP" &&
		u32(4, true) + 8 === bytes.length
	) {
		let animated = false,
			image = false;
		let p = 12;
		while (p + 8 <= bytes.length) {
			const length = u32(p + 4, true),
				type = ascii(bytes, p, 4);
			if (type === "ANMF" && length >= 16) animated = image = true;
			if ((type === "VP8 " || type === "VP8L") && length) image = true;
			p += 8 + length + (length % 2);
		}
		return image && p === bytes.length
			? { mime: "image/webp", animated }
			: null;
	}
	if (ascii(bytes, 4, 4) === "ftyp") {
		const end = u32(0);
		if (end < 16 || end % 4 || end > bytes.length - 8) return null;
		let avif = false,
			animated = false;
		for (let p = 8; p < end; p += 4) {
			if (p === 12) continue; // Minor version is not a brand.
			const brand = ascii(bytes, p, 4);
			if (brand === "avif") avif = true;
			if (brand === "avis") animated = true;
		}
		if (!avif && !animated) return null;
		let metadata = false,
			payload = false,
			p = end;
		while (p + 8 <= bytes.length) {
			let size = u32(p);
			const type = ascii(bytes, p + 4, 4);
			let headerSize = 8;
			if (size === 1) {
				if (p + 16 > bytes.length || u32(p + 8) !== 0) return null;
				size = u32(p + 12);
				headerSize = 16;
			} else if (size === 0) size = bytes.length - p;
			if (size < headerSize || p + size > bytes.length) return null;
			// Primary item metadata may itself contain the idat payload.
			if (type === "meta" && size >= headerSize + 12) metadata = true;
			if (type === "moov" && size >= headerSize + 8) metadata = true;
			if (type === "mdat" && size > headerSize) payload = true;
			p += size;
		}
		if (p !== bytes.length || !metadata || (animated && !payload)) return null;
		return { mime: "image/avif", animated };
	}
	if (
		header.startsWith("BM") &&
		bytes.length >= 26 &&
		u32(2, true) === bytes.length
	) {
		const dib = u32(14, true),
			pixels = u32(10, true);
		if (
			[12, 40, 52, 56, 64, 108, 124].includes(dib) &&
			pixels >= 14 + dib &&
			pixels < bytes.length
		) {
			const core = dib === 12;
			const width = core ? view.getUint16(18, true) : view.getInt32(18, true);
			const height = core ? view.getUint16(20, true) : view.getInt32(22, true);
			const planes = view.getUint16(core ? 22 : 26, true);
			const bits = view.getUint16(core ? 24 : 28, true);
			if (
				width > 0 &&
				height &&
				planes === 1 &&
				[1, 2, 4, 8, 16, 24, 32].includes(bits)
			)
				return { mime: "image/bmp" };
		}
	}
	return null;
}

function paletteSize(flags) {
	return flags & 0x80 ? 3 * (2 << (flags & 7)) : 0;
}
