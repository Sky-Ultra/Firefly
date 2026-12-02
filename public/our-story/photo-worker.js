self.onmessage = async ({ data: { buffer, mime } }) => {
	try {
		const source = new Uint8Array(buffer);
		let bytes;
		if (mime === "image/gif") {
			const { resizeGif } = await import("./gif-resize.js");
			bytes = resizeGif(source);
		} else {
			const { compressAnimatedWebp } = await import("./animated-webp.js");
			bytes = await compressAnimatedWebp(source, mime);
		}
		self.postMessage({ bytes }, [bytes.buffer]);
	} catch (error) {
		self.postMessage({
			error: /[\u4e00-\u9fff]/u.test(error.message)
				? error.message
				: "无法完整读取动画，请重新导出为 GIF 后再试。",
		});
	}
};
