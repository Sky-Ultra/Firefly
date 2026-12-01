import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown, gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";
import { gfm } from "micromark-extension-gfm";

const parser = { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] };
const writer = { extensions: [gfmToMarkdown()], bullet: "-", fences: true };
const tags = {
	paragraph: "p",
	strong: "strong",
	emphasis: "em",
	delete: "del",
	inlineCode: "code",
	blockquote: "blockquote",
	thematicBreak: "hr",
	break: "br",
	listItem: "li",
	table: "table",
	tableRow: "tr",
	tableCell: "td",
};
const text = (value) => document.createTextNode(value);
const element = (tag, value) => {
	const node = document.createElement(tag);
	if (value != null) node.textContent = value;
	return node;
};

export function safeLink(address) {
	// Only user-activated web and email links. Raw HTML is always shown as text.
	if (
		typeof address !== "string" ||
		!address.trim() ||
		/[\p{Cc}\\]/u.test(address)
	)
		return null;
	try {
		const url = new URL(address, location.href);
		if (["https:", "http:", "mailto:"].includes(url.protocol)) return url.href;
	} catch {}
	return null;
}

export function renderMarkdown(source, context = {}, editable = false) {
	const tree = fromMarkdown(source, parser);
	const definitions = new Map();
	const footnotes = new Map();
	const noteTargets = new Map();
	const references = new Map();
	const original = new WeakMap();
	const changed = new Set();
	const root = element("div");
	root.className = "sc-markdown";
	// Definitions can also occur inside a quote or a list.
	function index(node) {
		const map =
			node.type === "definition"
				? definitions
				: node.type === "footnoteDefinition"
					? footnotes
					: null;
		if (map && !map.has(node.identifier)) map.set(node.identifier, node);
		node.children?.forEach(index);
	}
	index(tree);
	for (const key of footnotes.keys())
		noteTargets.set(key, `sc-note-${crypto.randomUUID()}`);

	function noteLink(label, id, accessibleName) {
		const link = element("a", label);
		link.href = `#${id}`;
		link.ariaLabel = accessibleName;
		link.addEventListener("click", (event) => {
			event.preventDefault();
			const target = document.getElementById(id);
			target?.focus({ preventScroll: true });
			target?.scrollIntoView({ block: "nearest" });
		});
		return link;
	}

	function picture(node, address) {
		const entry = context.photos?.find(
			(photo) =>
				address === `photo:${photo.id}` ||
				address === context.photoPath(photo.id),
		);
		if (!entry) {
			const href = safeLink(address);
			const external = element(
				href && !editable ? "a" : "span",
				node.alt || "图片",
			);
			if (href && !editable) {
				external.href = href;
				external.target = "_blank";
				external.rel = "noopener noreferrer";
			}
			return external;
		}
		const img = element("img");
		img.alt = node.alt || entry.caption || "";
		img.loading = "lazy";
		img.decoding = "async";
		img.src = context.photoPath(entry.id);
		img.dataset.photoId = String(entry.id);
		return img;
	}

	function render(node, rowIndex) {
		if (node.type === "text") return text(node.value);
		let view;
		switch (node.type) {
			case "definition":
			case "footnoteDefinition":
				return document.createDocumentFragment();
			case "footnoteReference": {
				const label = node.label || node.identifier;
				view = element("sup");
				const target = noteTargets.get(node.identifier);
				if (target && !editable) {
					const refs = references.get(node.identifier) || [];
					const link = noteLink(`[${label}]`, target, `阅读脚注 ${label}`);
					link.id = `${target}-ref-${refs.length + 1}`;
					refs.push(link.id);
					references.set(node.identifier, refs);
					view.append(link);
				} else view.textContent = `[${label}]`;
				break;
			}
			case "image":
			case "imageReference":
				view = picture(node, (definitions.get(node.identifier) || node).url);
				break;
			case "link":
			case "linkReference": {
				const dest = definitions.get(node.identifier) || node;
				const href = safeLink(dest.url);
				view = element(href ? "a" : "span");
				if (href) {
					view.href = href;
					view.rel = "noopener noreferrer";
					if (!editable) view.target = "_blank";
				}
				if (dest.title) view.title = dest.title;
				break;
			}
			case "html":
				view = element("span", node.value);
				break;
			case "code":
				view = element("pre");
				view.append(element("code", node.value));
				break;
			case "heading":
				view = element(`h${node.depth}`);
				break;
			case "list":
				view = element(node.ordered ? "ol" : "ul");
				if (node.ordered && node.start !== 1) view.start = node.start;
				break;
			case "tableCell":
				view = element(rowIndex === 0 ? "th" : "td");
				break;
			default:
				view = element(tags[node.type] || "span", node.value);
		}
		original.set(view, node);
		if (
			editable &&
			["image", "imageReference", "footnoteReference", "html"].includes(
				node.type,
			)
		)
			view.contentEditable = "false";
		if (node.type === "listItem" && typeof node.checked === "boolean") {
			const check = element("input");
			check.type = "checkbox";
			check.checked = node.checked;
			check.disabled = !editable;
			check.ariaLabel = "任务完成状态";
			if (editable)
				check.addEventListener("change", () => {
					node.checked = check.checked;
					changed.add(check);
				});
			view.append(check);
		}
		if (node.type === "table") {
			const head = element("thead");
			const body = element("tbody");
			node.children.forEach((row, i) => {
				const tr = render(row, i);
				Array.from(tr.children).forEach((cell, c) => {
					if (node.align?.[c]) cell.style.textAlign = node.align[c];
				});
				(i === 0 ? head : body).append(tr);
			});
			view.append(head, body);
		} else {
			for (const child of node.children || [])
				view.append(render(child, rowIndex));
		}
		if (editable && ["heading", "paragraph", "tableCell"].includes(node.type)) {
			view.contentEditable = "true";
			view.setAttribute("role", "textbox");
			view.ariaLabel =
				node.type === "heading"
					? "编辑标题"
					: node.type === "tableCell"
						? "编辑表格单元格"
						: "编辑段落";
			view.setAttribute("aria-multiline", "true");
			view.addEventListener("input", () => changed.add(view));
			if (!view.hasChildNodes()) view.append(element("br"));
		}
		return view;
	}

	for (const node of tree.children) root.append(render(node));
	if (footnotes.size) {
		const aside = element("aside");
		aside.className = "sc-footnotes";
		for (const [key, def] of footnotes) {
			const label = def.label || key;
			const note = element("div");
			note.id = noteTargets.get(key);
			note.tabIndex = -1;
			note.append(element("strong", `[${label}]`));
			for (const node of def.children) note.append(render(node));
			const refs = references.get(key) || [];
			for (const [i, id] of refs.entries())
				note.append(
					noteLink(
						refs.length === 1 ? "↩" : `↩${i + 1}`,
						id,
						`返回脚注 ${label} 的第 ${i + 1} 处引用`,
					),
				);
			aside.append(note);
		}
		root.append(aside);
	}

	// Only editable phrasing is read back. Preserve original block structure, reference
	// definitions, task lists and fenced-code metadata across visual edits.
	function readInline(dom) {
		if (dom.nodeType === 3) return [{ type: "text", value: dom.data }];
		const previous = original.get(dom);
		if (
			previous &&
			["image", "imageReference", "footnoteReference", "html"].includes(
				previous.type,
			)
		)
			return [previous];
		if (dom.localName === "br") return [{ type: "break" }];
		if (dom.localName === "code")
			return [{ type: "inlineCode", value: dom.textContent }];
		const children = Array.from(dom.childNodes).flatMap(readInline);
		if (previous?.type === "link" || previous?.type === "linkReference")
			return [{ ...previous, children }];
		const type = {
			b: "strong",
			strong: "strong",
			i: "emphasis",
			em: "emphasis",
			strike: "delete",
			s: "delete",
			del: "delete",
		}[dom.localName];
		if (type && children.length) return [{ type, children }];
		if (dom.localName === "div" || dom.localName === "p")
			return dom.previousSibling ? [{ type: "break" }, ...children] : children;
		return children;
	}

	function appendParagraph() {
		const paragraph = { type: "paragraph", children: [] };
		tree.children.push(paragraph);
		const view = render(paragraph);
		const foot = root.querySelector(".sc-footnotes");
		root.insertBefore(view, foot);
		view.focus();
		changed.add(view);
	}

	if (editable) {
		root.addEventListener("paste", (event) => {
			event.preventDefault();
			document.execCommand(
				"insertText",
				false,
				event.clipboardData?.getData("text/plain") || "",
			);
		});
		root.addEventListener("dragover", (event) => event.preventDefault());
		root.addEventListener("drop", (event) => event.preventDefault());
		root.addEventListener("click", (event) => {
			if (event.target.closest("a")) event.preventDefault();
		});
		if (!tree.children.length) {
			appendParagraph();
			changed.clear();
		}
	}
	return {
		root,
		appendParagraph,
		read() {
			if (!changed.size) return source;
			for (const view of changed) {
				if (view.contentEditable === "true") {
					const empty =
						view.childNodes.length === 1 && view.firstChild.localName === "br";
					original.get(view).children = empty
						? []
						: Array.from(view.childNodes).flatMap(readInline);
				}
			}
			return toMarkdown(tree, writer);
		},
	};
}
