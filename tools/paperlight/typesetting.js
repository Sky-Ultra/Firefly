// All distances are logical print pixels. The preview's zoom and the PNG scale
// never change how much text fits on a page.
export const printDefaults = {
	longTitle: 30,
	phoneTitle: 25,
	posterTitle: 24,
	longSummary: 16,
	phoneSummary: 15,
	metaSize: 12,
	footerSize: 12,
	longInset: 36,
	phoneInset: 22,
	posterInset: 24,
	longVertical: 32,
	posterVertical: 24,
	phoneTop: 28,
	phoneBottom: 50,
	tracking: 0,
	paragraphSpacing: 100,
	indent: 0,
	bodyAlign: "left",
	titleAlign: "left",
	titleWeight: 700,
	summaryAlign: "left",
	summaryStyle: "bar",
	headerAlign: "left",
	footerAlign: "left",
	qrSize: 64,
	qrPosition: "right",
	coverPosition: "first",
	coverRatio: "original",
	stampPosition: "left",
	pageNumbers: true,
	pageAlign: "right",
	pageEdge: "bottom",
	lines: 6,
};

export function sizeFields(mode) {
	if (mode === "phone")
		return {
			body: "phoneFont",
			title: "phoneTitle",
			summary: "phoneSummary",
			inset: "phoneInset",
		};
	if (mode === "poster")
		return { body: "posterFont", title: "posterTitle", inset: "posterInset" };
	return {
		body: "font",
		title: "longTitle",
		summary: "longSummary",
		inset: "longInset",
	};
}

export const sizeLimits = {
	font: [10, 40],
	phoneFont: [10, 40],
	posterFont: [10, 32],
	phoneTitle: [14, 52],
	longTitle: [14, 64],
	posterTitle: [14, 54],
	longSummary: [10, 34],
	phoneSummary: [10, 32],
	metaSize: [9, 20],
	footerSize: [9, 20],
};

export function phoneMargins(doc) {
	const hasNumbers = doc.pageNumbers;
	return {
		top: Math.max(doc.phoneTop, hasNumbers && doc.pageEdge === "top" ? 38 : 0),
		bottom: Math.max(
			doc.phoneBottom,
			hasNumbers && doc.pageEdge === "bottom" ? 38 : 0,
		),
	};
}

export function printVariables(doc) {
	const { body, title, summary, inset } = sizeFields(doc.mode);
	const phone = doc.mode === "phone";
	const { top, bottom } = phoneMargins(doc);
	const level = doc[body];
	return {
		"--title-size": `${doc[title]}px`,
		"--title-weight": doc.titleWeight,
		"--summary-size": `${doc[summary ?? body]}px`,
		"--meta-size": `${doc.metaSize}px`,
		"--footer-size": `${doc.footerSize}px`,
		"--gutter": `${doc[inset]}px`,
		"--vertical": `${doc.mode === "poster" ? doc.posterVertical : doc.longVertical}px`,
		"--tracking": `${doc.tracking / 100}em`,
		"--paragraph-gap": `${(doc.paragraphSpacing / 100) * (phone ? 0.85 : 1.15)}em`,
		"--indent": `${doc.indent}em`,
		"--body-align": doc.bodyAlign,
		"--title-align": doc.titleAlign,
		"--summary-align": doc.summaryAlign,
		"--header-align": doc.headerAlign,
		"--footer-align": doc.footerAlign,
		"--qr-size": `${doc.qrSize}px`,
		"--cover-ratio":
			doc.coverRatio === "original"
				? doc.mode === "poster"
					? 425 / 200
					: 2
				: doc.coverRatio,
		"--figure-limit": `${780 - top - bottom - 8}px`,
		"--section-size": `${Math.min(phone ? 48 : 62, level * 1.4)}px`,
	};
}

export function quickStyle(mode, name) {
	const { body, title, inset } = sizeFields(mode);
	const phone = mode === "phone";
	const poster = mode === "poster";
	const preset = {
		compact: [poster ? 12 : 14, phone ? 21 : 23, phone ? 16 : 20, 90, 65],
		balanced: [
			phone ? 17 : poster ? 14 : 18,
			printDefaults[title],
			printDefaults[inset],
			100,
			100,
		],
		large: [
			poster ? 20 : phone ? 24 : 26,
			phone ? 32 : 36,
			phone ? 20 : 26,
			105,
			105,
		],
	}[name];
	const [font, heading, padding, lineSpacing, paragraphSpacing] = preset;
	return {
		[body]: font,
		[title]: heading,
		[inset]: padding,
		lineSpacing,
		paragraphSpacing,
		tracking: 0,
	};
}
