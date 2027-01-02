export function safeArticleTitle(title: string): string {
	const safe = Array.from(title.replace(/[<>:"/\\|?*\s]+/g, "-"))
		.slice(0, 56)
		.join("");
	return safe || "article";
}

export function articleFileBase(title: string, phone: boolean): string {
	return `${safeArticleTitle(title)}-${phone ? "phone" : "full"}`;
}

/** Keep ZIP entries flat and sortable even after extracting 100+ pages. */
export function articleImageName(
	base: string,
	index: number,
	total: number,
): string {
	const digits = Math.max(2, String(total).length);
	const page = String(index + 1).padStart(digits, "0");
	return total > 1 ? `${base}-${page}.png` : `${base}.png`;
}

/** PNGs are already compressed. Store one at a time without re-encoding them. */
export async function articleArchive(
	base: string,
	images: readonly { blob: Blob }[],
	signal: AbortSignal,
): Promise<Blob> {
	signal.throwIfAborted();
	const { Zip, ZipPassThrough } = await import("fflate");
	const parts: Blob[] = [];
	const zip = new Zip((error, data) => {
		if (error) throw error;
		parts.push(new Blob([data as Uint8Array<ArrayBuffer>]));
	});
	try {
		for (const [index, image] of images.entries()) {
			signal.throwIfAborted();
			const file = new ZipPassThrough(
				articleImageName(base, index, images.length),
			);
			zip.add(file);
			const bytes = await image.blob.arrayBuffer();
			signal.throwIfAborted();
			file.push(new Uint8Array(bytes), true);
		}
		zip.end();
		return new Blob(parts, { type: "application/zip" });
	} finally {
		zip.terminate();
	}
}
