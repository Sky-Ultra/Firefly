export async function photoData(file) {
	if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type))
		throw new Error("请选择 JPEG、PNG 或 WebP 照片。");
	if (file.size > 16 * 1024 * 1024)
		throw new Error("请选择小于 16 MiB 的原图。");
	const bitmap = await createImageBitmap(file);
	const canvas = document.createElement("canvas");
	try {
		const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
		canvas.width = Math.max(1, Math.round(bitmap.width * scale));
		canvas.height = Math.max(1, Math.round(bitmap.height * scale));
		canvas
			.getContext("2d")
			.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	} finally {
		bitmap.close();
	}
	for (const quality of [0.85, 0.7, 0.5, 0.32]) {
		const data = canvas.toDataURL("image/webp", quality).split(",")[1];
		if (data && data.length <= 1024 * 1024) return data;
	}
	throw new Error("压缩后的照片仍过大，请裁剪后重试。");
}
