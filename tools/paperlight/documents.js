import { unzipSync } from "fflate";
import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown } from "mdast-util-gfm";
import { gfm } from "micromark-extension-gfm";
import { decorate, wordParagraph } from "./highlights.js";

export const MAX_CHARS = 120000;
export const formats = ".md,.markdown,.txt,.docx,.odt";
export const pictures = "image/jpeg,image/png,image/webp,image/avif";
const mib = 1024 * 1024;

export function markdown(source, enabled = true) {
	if (!enabled)
		return {
			type: "root",
			children: source.split(/\n\n+/).map((value) => ({
				type: "paragraph",
				children: [{ type: "text", value }],
			})),
		};
	return decorate(
		fromMarkdown(source, {
			extensions: [gfm()],
			mdastExtensions: [gfmFromMarkdown()],
		}),
	);
}

export function plain(node) {
	const { type, children = [] } = node;
	if (type === "break") return "\n";
	if (type === "thematicBreak") return "——";
	if (type === "image" || type === "imageReference")
		return node.alt ? `〔${node.alt}〕` : "";
	if (type === "list")
		return children
			.map(
				(item, i) =>
					(node.ordered ? `${(node.start ?? 1) + i}. ` : "• ") + plain(item),
			)
			.join("\n");
	if (type === "tableRow") return children.map(plain).join("\t");
	if (type === "definition") return "";
	if (
		type === "link" &&
		node.url &&
		children.map(plain).join("") !== node.url &&
		/^https?:\/\//i.test(node.url)
	)
		return `${children.map(plain).join("")} (${node.url})`;
	const separator =
		type === "root" || type === "blockquote"
			? "\n\n"
			: type === "table" || type === "listItem"
				? "\n"
				: "";
	return node.value ?? children.map(plain).join(separator);
}

export function readMarkdown(input, name) {
	let source = input;
	const header = source.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/);
	const fields = {};
	if (header && /^[\w-]+:/m.test(header[1])) {
		for (const line of header[1].split("\n")) {
			const match = line.match(
				/^(title|author|description|summary|date|published):\s*(.+)$/,
			);
			if (match)
				fields[match[1]] = match[2].trim().replace(/^(["'])(.*)\1$/, "$2");
		}
		source = source.slice(header[0].length).trimStart();
	}
	const head = source.match(/^\s*#\s+([^\n]+)(?:\n|$)/);
	const title = head ? head[1].trim() : "";
	if (head && (!fields.title || fields.title === plain(markdown(title)).trim()))
		source = source.slice(head[0].length).trimStart();
	return {
		title: fields.title || title || name,
		body: source,
		author: fields.author || "",
		summary: fields.description || fields.summary || "",
		date: (fields.date || fields.published || "").split("T")[0],
	};
}

function decode(bytes) {
	const encoding =
		bytes[0] === 255 && bytes[1] === 254
			? "utf-16le"
			: bytes[0] === 254 && bytes[1] === 255
				? "utf-16be"
				: "utf-8";
	try {
		return new TextDecoder(encoding, { fatal: true }).decode(bytes);
	} catch {
		return new TextDecoder("gb18030").decode(bytes);
	}
}

function xml(bytes) {
	const source = decode(bytes);
	if (/<!DOCTYPE|<!ENTITY/i.test(source))
		throw new Error("不支持带外部定义的文档。");
	const doc = new DOMParser().parseFromString(source, "application/xml");
	if (doc.querySelector("parsererror"))
		throw new Error("无法读取文档结构，请重新另存为 DOCX 或 ODT。");
	return doc;
}

const all = (root, tag) => Array.from(root.getElementsByTagNameNS("*", tag));
const first = (root, tag) => root.getElementsByTagNameNS("*", tag)[0];
const attr = (node, key) =>
	node && Array.from(node.attributes).find((a) => a.localName === key)?.value;
const escapeText = (str) =>
	str
		.replace(/([\\*_[\]~\x60|<>&])/g, "\\$1")
		.replace(/^([+#-]+)(?= |$)/, "\\$1")
		.replace(/^(\d+)([.)]) /, "$1\\$2 ");

export async function readPicture(file) {
	if (!pictures.split(",").includes(file.type) || file.size > 16 * mib)
		throw new Error("请用 16 MB 以内的 JPG、PNG、WebP 或 AVIF。");
	const url = await new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = () => reject(new Error("无法读取图片。"));
		reader.readAsDataURL(file);
	});
	const image = new Image();
	image.src = url;
	try {
		await image.decode();
	} catch {
		throw new Error("这张图片无法解码，请换一张。");
	}
	if (image.naturalWidth * image.naturalHeight > 48000000)
		throw new Error("图片尺寸过大，请先缩小到 4800 万像素以内。");
	return url;
}

// Read document content only. No HTML injection, macros, external relationships
// or remote image requests. Local image IDs stay short in the editable source.
async function readOffice(bytes, name, odt) {
	let budget = 40 * mib;
	const main = odt ? "content.xml" : "word/document.xml";
	const rels = "word/_rels/document.xml.rels";
	const styles = "word/styles.xml";
	let files;
	try {
		files = unzipSync(bytes, {
			filter(entry) {
				if (
					entry.name !== main &&
					entry.name !== rels &&
					entry.name !== styles &&
					!/^(?:word\/media|Pictures)\/[^/]+\.(?:jpe?g|png|webp|avif)$/i.test(
						entry.name,
					)
				)
					return false;
				budget -= entry.originalSize;
				if (budget < 0 || entry.originalSize > 16 * mib) throw new RangeError();
				return true;
			},
		});
	} catch {
		throw new Error("文档过大、已加密或损坏。请另存一份较小的未加密文档再试。");
	}
	if (!files[main]) throw new Error("没有找到文档正文，请检查文件格式。");
	const doc = xml(files[main]);
	const body = first(doc, odt ? "text" : "body");
	if (!body) throw new Error("没有找到可以读取的正文。");
	const links = new Map();
	if (files[rels])
		for (const r of all(xml(files[rels]), "Relationship")) {
			if (r.getAttribute("TargetMode") === "External") continue;
			const target = r.getAttribute("Target") || "";
			links.set(
				r.getAttribute("Id"),
				target.startsWith("/") ? target.slice(1) : `word/${target}`,
			);
		}
	const assets = new Map();
	const paths = new Map();
	let skipped = 0;
	function image(node) {
		const path = odt ? attr(node, "href") : links.get(attr(node, "embed"));
		if (!files[path] || typeof path !== "string") {
			skipped++;
			return "〔未嵌入的插图〕";
		}
		if (!paths.has(path)) paths.set(path, `figure-${paths.size + 1}`);
		const id = paths.get(path);
		return `![插图 ${id.slice(7)}](local:${id})`;
	}
	function inline(node) {
		if (node.nodeType === 3) return odt ? escapeText(node.data) : "";
		if (node.nodeType !== 1) return "";
		switch (node.localName) {
			case "t":
				return escapeText(node.textContent);
			case "tab":
				return "    ";
			case "s":
				return odt ? " " : "";
			case "cr":
			case "br":
			case "line-break":
				return "  \n";
			case "blip":
			case "image":
				return image(node);
			case "del":
			case "pPr":
			case "rPr":
			case "Fallback":
				return "";
			default:
				return Array.from(node.childNodes, inline).join("");
		}
	}
	const paragraph = odt
		? inline
		: wordParagraph(files[styles] && xml(files[styles]), inline);
	const blocks = [];
	function block(element) {
		const tag = element.localName;
		if (tag === "tbl" || tag === "table") {
			const rows = all(element, odt ? "table-row" : "tr").map((row) =>
				Array.from(row.children)
					.filter((cell) => ["tc", "table-cell"].includes(cell.localName))
					.map((cell) =>
						all(cell, "p").map(paragraph).join(" ").replace(/\n/g, " "),
					),
			);
			if (rows[0]?.length) {
				rows.splice(
					1,
					0,
					rows[0].map(() => "---"),
				);
				blocks.push(rows.map((row) => `| ${row.join(" | ")} |`).join("\n"));
			}
		} else if (tag === "p" || tag === "h") {
			const value = paragraph(element).trim();
			if (!value) {
				if (blocks.length) blocks.push("<br>");
				return;
			}
			const style = attr(first(element, "pStyle"), "val") || "";
			const level = Number(
				attr(element, "outline-level") ||
					style.match(/^(?:heading|标题)\s*([1-6])$/i)?.[1] ||
					(/^(?:title|标题)$/i.test(style) ? 1 : 0),
			);
			const list =
				first(element, "numPr") ||
				element.parentElement?.localName === "list-item";
			const prefix =
				level >= 1 && level <= 6 ? `${"#".repeat(level)} ` : list ? "- " : "";
			blocks.push(prefix + value);
		} else if (
			["sdt", "sdtContent", "list", "list-item", "section"].includes(tag)
		) {
			Array.from(element.children).forEach(block);
		}
	}
	Array.from(body.children).forEach(block);
	while (blocks.at(-1) === "<br>") blocks.pop();
	if (!blocks.length) throw new Error("文档里没有可用的文字。");
	for (const [path, id] of paths) {
		const ext = path.split(".").pop().toLowerCase().replace(/^jpg$/, "jpeg");
		try {
			assets.set(
				`local:${id}`,
				await readPicture(new Blob([files[path]], { type: `image/${ext}` })),
			);
		} catch {
			skipped++;
		}
	}
	return { ...readMarkdown(blocks.join("\n\n"), name), assets, skipped };
}

export async function readDocument(file) {
	const ext = `.${file.name.split(".").pop().toLowerCase()}`;
	const name = file.name.slice(0, -ext.length) || "未命名";
	if (ext === ".doc")
		throw new Error("旧版 .doc 请先在 Word 里另存为 .docx，或直接粘贴正文。");
	if (!formats.split(",").includes(ext))
		throw new Error("请选择 Markdown、DOCX、ODT 或 TXT 文件。");
	if (file.size > 24 * mib) throw new Error("文档超过 24 MB，请分篇导入。");
	const bytes = new Uint8Array(await file.arrayBuffer());
	const office = ext === ".docx" || ext === ".odt";
	const source = office ? "" : decode(bytes).replace(/\r\n?/g, "\n");
	if (source.includes("\0"))
		throw new Error("请检查文档格式或将文字保存为 UTF-8。");
	if (source.length > MAX_CHARS)
		throw new Error("篇幅超过 12 万字符，请分篇导入。");
	const doc = office
		? await readOffice(bytes, name, ext === ".odt")
		: ext === ".txt"
			? { title: name, body: source, useMarkdown: false }
			: readMarkdown(source, name);
	if (!doc.body.trim() && !doc.summary && doc.title === name)
		throw new Error("这个文档里还没有文字。");
	if (doc.body.length > MAX_CHARS)
		throw new Error("篇幅超过 12 万字符，请分篇导入。");
	return doc;
}
