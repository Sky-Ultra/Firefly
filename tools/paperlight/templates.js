import { PINK } from "./layout.js";
import { sizeLimits } from "./typesetting.js";

export const TEMPLATE_KEY = "paperlight:templates:v1";
export const templateModes = ["poster", "long", "phone"];
export const MAX_NAME = 32;
const align = ["left", "center", "right"];
const flag = [true, false];
const range = (min, max) => (value) =>
	Number.isInteger(value) && value >= min && value <= max;
const size = (field) => range(...sizeLimits[field]);

// Only presentation fields may cross the document boundary. In particular no
// body, metadata strings, links, uploaded files or image URLs are persisted.
const shared = {
	fontFamily: ["sans", "serif", "kai"],
	lineSpacing: range(85, 155),
	quality: [0, 1, 2],
	paper: ["#ffffff", "#fff9ec", "#eff6ff"],
	accent: [PINK, "#4280d6", "#338375", "#ba5877", "#916746"],
	highlights: ["theme", "original", "custom"],
	marker: (value) => typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value),
	titleAlign: align,
	titleWeight: [500, 700, 850],
	summaryAlign: align,
	summaryStyle: ["bar", "box", "plain"],
	metaSize: size("metaSize"),
	headerAlign: align,
	headerPosition: ["first", "before", "after", "last"],
	showHeader: flag,
	showWords: flag,
	showMinutes: flag,
	showDate: flag,
	showAuthor: flag,
	showParagraphs: flag,
	pace: [200, 300, 400],
	footerSize: size("footerSize"),
	footerAlign: align,
	byline: flag,
	qrSize: range(48, 88),
	qrPosition: ["left", "right", "bottom"],
	coverPosition: ["first", "title", "summary"],
	coverRatio: ["original", "3 / 1", "16 / 9", "4 / 3"],
	x: range(0, 100),
	y: range(0, 100),
	crop: range(100, 240),
};
const article = {
	...shared,
	articleQR: flag,
	tracking: range(0, 15),
	paragraphSpacing: range(35, 200),
	indent: [0, 1, 2],
	bodyAlign: [...align, "justify"],
};
const fields = {
	poster: {
		...shared,
		posterTitle: size("posterTitle"),
		posterFont: size("posterFont"),
		posterInset: range(12, 44),
		posterVertical: range(10, 72),
		lines: range(1, 14),
		stampPosition: align,
		qr: flag,
	},
	long: {
		...article,
		font: size("font"),
		longTitle: size("longTitle"),
		longSummary: size("longSummary"),
		width: [480, 600, 760],
		longInset: range(12, 90),
		longVertical: range(10, 72),
	},
	phone: {
		...article,
		phoneFont: size("phoneFont"),
		phoneTitle: size("phoneTitle"),
		phoneSummary: size("phoneSummary"),
		phoneInset: range(10, 48),
		phoneTop: range(12, 80),
		phoneBottom: range(12, 80),
		pageNumbers: flag,
		pageAlign: align,
		pageEdge: ["top", "bottom"],
	},
};

export function templateValues(doc, mode = doc.mode) {
	if (!templateModes.includes(mode)) throw new Error("请选择图片版式。");
	const values = {};
	for (const [field, rule] of Object.entries(fields[mode])) {
		const value = doc[field];
		if (!(Array.isArray(rule) ? rule.includes(value) : rule(value)))
			throw new Error("排版参数无效，请检查模板。");
		values[field] = value;
	}
	return values;
}

// Empty means deliberately no cover. Null preserves the destination photo.
// A gallery ID remains usable when the site's hashed image URLs change.
export function templatePhoto(doc, covers) {
	if (doc.pendingPhoto !== undefined) return doc.pendingPhoto;
	if (doc.cover == null) return null;
	return doc.cover
		? (covers.find((item) => item.url === doc.cover)?.id ?? null)
		: "";
}
export function photoPatch(id, covers) {
	if (id === "") return { cover: "" };
	const image = covers.find((item) => item.id === id);
	return image ? { cover: image.url } : {};
}
export function matchesTemplate(item, doc, covers) {
	return (
		item.mode === doc.mode &&
		(item.photo === null || item.photo === templatePhoto(doc, covers)) &&
		Object.entries(item.values).every(([key, value]) => doc[key] === value)
	);
}
function cleanName(input) {
	const name = typeof input === "string" ? input.trim() : "";
	if (!name || name.length > MAX_NAME)
		throw new Error(`请输入 1 至 ${MAX_NAME} 个字符的模板名称。`);
	return name;
}
function cleanTemplate(item) {
	const { mode, id, name, photo, values } = item;
	if (
		typeof id !== "string" ||
		!id ||
		id.length > 80 ||
		!(
			photo === null ||
			(typeof photo === "string" &&
				photo.length <= 512 &&
				!photo.includes(":") &&
				!photo.includes("/"))
		)
	)
		throw new Error("模板格式无效。");
	return {
		mode,
		id,
		name: cleanName(name),
		photo,
		values: templateValues(values, mode),
	};
}
export function readTemplates(storage) {
	try {
		const raw = (storage ?? window.localStorage).getItem(TEMPLATE_KEY);
		if (raw === null) return { items: [], preferred: null };
		const data = JSON.parse(raw);
		const items = data.items.map(cleanTemplate);
		if (new Set(items.map((item) => item.id)).size !== items.length)
			throw new Error();
		const preferred =
			items.find((item) => item.id === data.preferred)?.id ?? null;
		return { items, preferred };
	} catch {
		return {
			items: [],
			preferred: null,
			error: "本机模板暂时无法读取，请检查浏览器的存储设置。",
		};
	}
}
export function preferredTemplate(storage) {
	const { items, preferred } = readTemplates(storage);
	return items.find((item) => item.id === preferred);
}

export function updateTemplates(action, storage) {
	// Read again before writing to retain changes made from another open tab.
	const library = readTemplates(storage);
	if (library.error) throw new Error(library.error);
	const { items } = library;
	const current = items.find((item) => item.id === action.id);
	if (action.type !== "create" && !current)
		throw new Error("这套模板已被移除，请重新选择。");
	switch (action.type) {
		case "create":
		case "rename":
		case "replace": {
			const next =
				action.type === "rename"
					? { ...current, name: action.name }
					: {
							mode: current?.mode ?? action.doc.mode,
							id: current?.id ?? crypto.randomUUID(),
							name: current?.name ?? action.name,
							photo: action.photo,
							values: action.doc,
						};
			if (action.type === "replace" && current.mode !== action.doc.mode)
				throw new Error("版式不同，不能覆盖。");
			const item = cleanTemplate(next);
			if (
				items.some(
					(t) =>
						t.id !== item.id && t.mode === item.mode && t.name === item.name,
				)
			)
				throw new Error("这个版式已有同名模板，请换个名字。");
			if (current) items[items.indexOf(current)] = item;
			else items.unshift(item);
			if (action.type === "create" && action.prefer)
				library.preferred = item.id;
			break;
		}
		case "prefer":
			library.preferred = library.preferred === current.id ? null : current.id;
			break;
		case "delete":
			library.items = items.filter((item) => item !== current);
			if (library.preferred === current.id) library.preferred = null;
			break;
		default:
			throw new Error("不支持的模板操作。");
	}
	try {
		(storage ?? window.localStorage).setItem(
			TEMPLATE_KEY,
			JSON.stringify(library),
		);
	} catch {
		throw new Error("未能保存，请检查浏览器的可用空间和存储权限。");
	}
	return library;
}
