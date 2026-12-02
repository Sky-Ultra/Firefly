import { fromMarkdown } from "mdast-util-from-markdown";
import { gfmFromMarkdown, gfmToMarkdown } from "mdast-util-gfm";
import { mathFromMarkdown, mathToMarkdown } from "mdast-util-math";
import { toMarkdown } from "mdast-util-to-markdown";
import { gfm } from "micromark-extension-gfm";
import { math } from "micromark-extension-math";
import { renderCode, renderFormula } from "./markdown-literals.js";

const parser = {
	extensions: [gfm(), math()],
	mdastExtensions: [gfmFromMarkdown(), mathFromMarkdown()],
};
const writer = {
	extensions: [gfmToMarkdown(), mathToMarkdown()],
	bullet: "-",
	fences: true,
};
const atomicInline = new Set([
	"image",
	"imageReference",
	"footnoteReference",
	"html",
	"inlineMath",
]);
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

	function editLiteral(node) {
		const view = element("div");
		view.className = "sc-literal-editor";
		if (node.type === "code") {
			const language = element("input");
			language.type = "text";
			language.value = [node.lang, node.meta].filter(Boolean).join(" ");
			language.placeholder = "代码语言（可选）";
			language.setAttribute("aria-label", "代码语言与说明");
			language.addEventListener("input", () => {
				const match = /^(\S+)(?:\s+(.*))?$/.exec(language.value.trim());
				node.lang = match?.[1] || null;
				node.meta = match?.[2] || null;
				changed.add(language);
			});
			view.append(language);
		}
		const area = element("textarea");
		area.rows = Math.min(10, Math.max(2, node.value.split("\n").length));
		area.spellcheck = false;
		area.value = node.value;
		area.setAttribute(
			"aria-label",
			node.type === "math" ? "编辑公式" : "编辑代码",
		);
		area.addEventListener("input", () => {
			node.value = area.value;
			changed.add(area);
		});
		view.append(area);
		return view;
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
			case "inlineMath":
				view = renderFormula(node.value, false);
				break;
			case "math":
				view = editable ? editLiteral(node) : renderFormula(node.value, true);
				break;
			case "code":
				view = editable ? editLiteral(node) : renderCode(node.value, node.lang);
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
		if (editable && atomicInline.has(node.type)) view.contentEditable = "false";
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
			if (editable) {
				const wrapper = element("div");
				wrapper.className = "sc-table-editor";
				const actions = element("div");
				const addRow = element("button", "添加一行");
				const addColumn = element("button", "添加一列");
				addRow.type = addColumn.type = "button";
				const emptyCell = () => ({ type: "tableCell", children: [] });
				const width = () =>
					Math.max(...node.children.map((row) => row.children.length));
				addRow.addEventListener("click", () => {
					const row = {
						type: "tableRow",
						children: Array.from({ length: width() }, emptyCell),
					};
					node.children.push(row);
					const tr = render(row, node.children.length - 1);
					for (const [c, cell] of Array.from(tr.children).entries()) {
						if (node.align?.[c]) cell.style.textAlign = node.align[c];
					}
					body.append(tr);
					changed.add(view);
					tr.firstElementChild.focus();
				});
				addColumn.addEventListener("click", () => {
					const columns = width() + 1;
					node.children.forEach((row, i) => {
						const tr = i === 0 ? head.children[0] : body.children[i - 1];
						while (row.children.length < columns) {
							const cell = emptyCell();
							row.children.push(cell);
							tr.append(render(cell, i));
						}
					});
					changed.add(view);
					head.children[0].lastElementChild.focus();
				});
				actions.append(addRow, addColumn);
				wrapper.append(view, actions);
				original.set(wrapper, node);
				return wrapper;
			}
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
	const aside = element("aside");
	aside.className = "sc-footnotes";
	function appendNote(key, def) {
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
		return note;
	}
	for (const [key, def] of footnotes) appendNote(key, def);
	if (footnotes.size) root.append(aside);

	// Only editable phrasing is read back. Preserve original block structure, reference
	// definitions, task lists and fenced-code metadata across visual edits.
	function readInline(dom) {
		if (dom.nodeType === 3) return [{ type: "text", value: dom.data }];
		const previous = original.get(dom);
		if (previous && atomicInline.has(previous.type)) return [previous];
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

	let currentBlock;
	function insertBlock(block) {
		const i = tree.children.indexOf(original.get(currentBlock));
		const next =
			i >= 0 ? currentBlock.nextSibling : aside.parentNode ? aside : null;
		tree.children.splice(i < 0 ? tree.children.length : i + 1, 0, block);
		const view = render(block);
		root.insertBefore(view, next);
		const field = view.matches("[contenteditable=true]")
			? view
			: view.querySelector("[contenteditable=true], textarea");
		field?.focus();
		changed.add(view);
		return view;
	}
	function appendParagraph() {
		return insertBlock({ type: "paragraph", children: [] });
	}
	function insertFootnote() {
		let number = 1;
		while (footnotes.has(String(number))) number++;
		const key = String(number);
		const def = {
			type: "footnoteDefinition",
			identifier: key,
			label: key,
			children: [
				{ type: "paragraph", children: [{ type: "text", value: "脚注内容" }] },
			],
		};
		footnotes.set(key, def);
		noteTargets.set(key, `sc-note-${crypto.randomUUID()}`);
		const ref = render({
			type: "footnoteReference",
			identifier: key,
			label: key,
		});
		const selection = document.getSelection();
		const range = selection?.rangeCount
			? selection.getRangeAt(0).cloneRange()
			: null;
		const end = range?.endContainer;
		let field = (end?.nodeType === 1 ? end : end?.parentElement)?.closest(
			"[contenteditable]",
		);
		if (
			field?.contentEditable === "true" &&
			root.contains(field) &&
			!aside.contains(field)
		) {
			if (field.childNodes.length === 1 && field.firstChild.localName === "br")
				field.replaceChildren(ref);
			else {
				range.collapse(false);
				range.insertNode(ref);
			}
		} else {
			field = appendParagraph();
			field.replaceChildren(ref);
		}
		changed.add(field);
		tree.children.push(def);
		if (!aside.parentNode) root.append(aside);
		const target = appendNote(key, def).querySelector("[contenteditable=true]");
		target.focus();
		selection?.selectAllChildren(target);
	}

	if (editable) {
		root.addEventListener("focusin", (event) => {
			let block = event.target;
			while (block && block.parentNode !== root) block = block.parentNode;
			currentBlock = block;
		});
		root.addEventListener("paste", (event) => {
			if (event.target.matches("textarea, input")) return;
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
		insertBlock(source) {
			const [block] = fromMarkdown(source, parser).children;
			if (block) insertBlock(block);
		},
		insertFootnote,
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
