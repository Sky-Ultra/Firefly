// Allow only these inline spans, never attributes or HTML from a document.
const names = {
	mark: "highlight",
	u: "underline",
	s: "delete",
	strike: "delete",
	del: "delete",
	i: "emphasis",
	em: "emphasis",
	b: "strong",
	strong: "strong",
	sup: "sup",
	sub: "sub",
	span: "ink",
};
const inlineTag =
	/^<(\/?)(mark|u|s|strike|del|em|i|b|strong|sup|sub|span)(?: class=["']theme-highlight["']| data-color=["'](#[a-f0-9]{6})["'])?\s*>$/i;

// Original Word swatches include dark blue and black, and the picker accepts
// any sRGB colour. Keep the theme's ordinary text for light backgrounds.
export function markerInk(hex) {
	if (!hex) return "inherit";
	const [r, g, b] = hex
		.slice(1)
		.match(/../g)
		.map((channel) => {
			const v = Number.parseInt(channel, 16) / 255;
			return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
		});
	const light = r * 0.2126 + g * 0.7152 + b * 0.0722;
	return light < 0.18 ? "#fff" : light < 0.32 ? "#000" : "inherit";
}

export function decorate(node) {
	if (!node.children) return node;
	const output = [];
	const stack = [{ children: output }];
	const add = (child) => stack.at(-1).children.push(child);
	function open(type, color, source) {
		const element = { type, color, source, children: [] };
		add(element);
		stack.push(element);
	}
	for (const child of node.children) {
		if (child.type === "html") {
			if (/^<br\s*\/?>$/i.test(child.value)) {
				add({ type: "break" });
				continue;
			}
			const match = inlineTag.exec(child.value);
			if (match) {
				const type = names[match[2].toLowerCase()];
				if (match[1] && stack.at(-1).type === type) {
					stack.pop();
					continue;
				}
				if (!match[1] && stack.length < 32) {
					open(type, match[3], child.value);
					continue;
				}
			}
		}
		if (child.type === "text" && child.value.includes("==")) {
			for (const token of child.value.split(/(==)/)) {
				if (!token) continue;
				if (token !== "==") add({ type: "text", value: token });
				else if (stack.at(-1).source === "==") stack.pop();
				else open("highlight", null, token);
			}
		} else add(decorate(child));
	}
	// Half-written tags in the editor stay visible until closed.
	while (stack.length > 1) {
		const last = stack.pop();
		const parent = stack.at(-1).children;
		parent.pop();
		parent.push({ type: "text", value: last.source });
		for (const child of last.children) parent.push(child);
	}
	return { ...node, children: output };
}

const wordColors = {
	black: "000000",
	blue: "0000FF",
	cyan: "00FFFF",
	green: "00FF00",
	magenta: "FF00FF",
	red: "FF0000",
	yellow: "FFFF00",
	white: "FFFFFF",
	darkBlue: "000080",
	darkCyan: "008080",
	darkGreen: "008000",
	darkMagenta: "800080",
	darkRed: "800000",
	darkYellow: "808000",
	darkGray: "808080",
	lightGray: "C0C0C0",
};

const color = (value) => (/^[a-f\d]{6}$/i.test(value) ? `#${value}` : null);
const part = (node, tag) =>
	node && Array.from(node.children).find((c) => c.localName === tag);
const attr = (node, key) =>
	node && Array.from(node.attributes).find((a) => a.localName === key)?.value;
const val = (node) => attr(node, "val");
const enabled = (node) => !["0", "off", "false", "none"].includes(val(node));

function properties(node) {
	const result = {};
	if (!node) return result;
	for (const child of node.children) {
		switch (child.localName) {
			case "b":
			case "bCs":
				result.b = enabled(child);
				break;
			case "i":
			case "iCs":
				result.i = enabled(child);
				break;
			case "u":
				result.u = enabled(child);
				break;
			case "strike":
			case "dstrike":
				result.s = enabled(child);
				break;
			case "vertAlign":
				result.align = val(child);
				break;
			case "highlight":
				result.highlight = color(wordColors[val(child)]);
				break;
			case "shd":
				result.shading = color(attr(child, "fill"));
				break;
			case "color":
				result.ink = color(val(child));
				break;
		}
	}
	return result;
}

// Word splits runs anytime proofing or another nonvisual property changes.
// Keep surrounding formatting open while it still applies, including across
// nested emphasis. Each real highlight then gets just one pair of rounded ends.
export function wordParagraph(styles, readRun) {
	const definitions = new Map();
	const cache = new Map();
	let normal = {};
	if (styles) {
		for (const item of styles.getElementsByTagNameNS("*", "style"))
			definitions.set(attr(item, "styleId"), item);
		normal = properties(
			part(styles.getElementsByTagNameNS("*", "rPrDefault")[0], "rPr"),
		);
	}
	function inherit(id, depth = 0) {
		if (!id || depth > 20 || !definitions.has(id)) return {};
		if (cache.has(id)) return cache.get(id);
		const style = definitions.get(id);
		const result = {
			...inherit(val(part(style, "basedOn")), depth + 1),
			...properties(part(style, "rPr")),
		};
		cache.set(id, result);
		return result;
	}
	return (element) => {
		let text = "";
		const base = {
			...normal,
			...inherit(val(part(part(element, "pPr"), "pStyle"))),
		};
		const open = [];
		function close(after) {
			while (open.length > after) text += `</${open.pop().split(" ")[0]}>`;
		}
		for (const run of element.getElementsByTagNameNS("*", "r")) {
			let hidden = false;
			for (
				let current = run.parentElement;
				current && current !== element;
				current = current.parentElement
			)
				if (["del", "Fallback", "moveFrom"].includes(current.localName))
					hidden = true;
			if (hidden) continue;
			const value = readRun(run);
			if (!value) continue;
			const props = part(run, "rPr");
			const style = {
				...base,
				...inherit(val(part(props, "rStyle"))),
				...properties(props),
			};
			const tint = style.highlight || style.shading;
			const tags = [
				tint && `mark data-color="${tint}"`,
				style.ink && `span data-color="${style.ink}"`,
				style.b && "b",
				style.i && "i",
				style.u && "u",
				style.s && "s",
				style.align === "superscript" && "sup",
				style.align === "subscript" && "sub",
			].filter(Boolean);
			let same = 0;
			while (same < open.length && open[same] === tags[same]) same++;
			close(same);
			for (const tag of tags.slice(same)) {
				text += `<${tag}>`;
				open.push(tag);
			}
			text += value;
		}
		close(0);
		return text;
	};
}
