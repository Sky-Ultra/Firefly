const node = (tag, label) => {
	const element = document.createElement(tag);
	if (label != null) element.textContent = label;
	return element;
};
const tool = (label, action) => {
	const b = node("button", label);
	b.type = "button";
	b.addEventListener("click", action);
	return b;
};

export async function markdownEngine() {
	// Astro bundles the same parser for the public and authenticated documents.
	const name = "story-markdown-engine";
	if (!customElements.get(name) && document.readyState !== "complete")
		await new Promise((resolve) =>
			window.addEventListener("load", resolve, { once: true }),
		);
	const engine = customElements.get(name);
	if (!engine) throw new Error("Markdown 排版未载入，请刷新页面重试。");
	return engine.load();
}

export function createStoryEditor(form, item, context, report, legacyProse) {
	const group = node("section");
	group.className = "sc-composer";
	const label = node("label", "正文");
	const area = node("textarea");
	area.id = "sc-body-" + crypto.randomUUID();
	area.name = "body";
	area.rows = 10;
	area.maxLength = 12000;
	area.value = item.body || "";
	label.htmlFor = area.id;
	const format = node("input");
	format.type = "hidden";
	format.name = "bodyFormat";
	format.value = item.id ? item.bodyFormat || "legacy" : "markdown";
	const modes = node("div");
	modes.className = "sc-editor-modes";
	modes.setAttribute("role", "group");
	modes.ariaLabel = "编辑视图";
	const toolbar = node("div");
	toolbar.className = "sc-format";
	toolbar.setAttribute("role", "group");
	toolbar.ariaLabel = "文字格式";
	const output = node("div");
	const head = node("div");
	head.className = "sc-composer-head";
	head.append(label, modes);
	group.append(head, format, toolbar, area, output);
	form.append(group);
	let mode = "source",
		visual,
		generation = 0;
	const controls = new Map();
	function fits(value) {
		if (value.length <= area.maxLength) return true;
		report("正文最多 12000 个字符。");
		return false;
	}
	function sourceFormat(open, close, hint) {
		const start = area.selectionStart,
			end = area.selectionEnd;
		const value = area.value.slice(start, end) || hint;
		const insert = open + value + close;
		if (!fits(area.value.slice(0, start) + insert + area.value.slice(end)))
			return;
		area.setRangeText(insert, start, end, "end");
		area.setSelectionRange(
			start + open.length,
			start + open.length + value.length,
		);
		area.focus();
	}
	function sourceFootnote() {
		const end = area.selectionEnd;
		let id = 1;
		while (area.value.includes("[^" + id + "]")) id++;
		const ref = "[^" + id + "]";
		const value = area.value.slice(0, end) + ref + area.value.slice(end);
		const definition = "脚注内容";
		const body = value + "\n\n" + ref + ": " + definition;
		if (!fits(body)) return;
		area.value = body;
		area.focus();
		area.setSelectionRange(body.length - definition.length, body.length);
	}
	const blocks = [
		["标题", "## ", "", "标题"],
		["引用", "> ", "", "引用"],
		["列表", "- ", "", "条目"],
		["有序列表", "1. ", "", "条目"],
		["任务", "- [ ] ", "", "待办"],
		["代码块", "```\n", "\n```", "代码"],
		["表格", "| ", " | 项目 |\n| --- | --- |\n| 内容 | 内容 |", "日期"],
		["独立公式", "$$\n", "\n$$", "x^2"],
	];
	function insertMenu() {
		const menu = node("select");
		menu.setAttribute("aria-label", "插入内容块");
		const title = node("option", "插入内容…");
		title.value = "";
		title.disabled = true;
		title.selected = true;
		menu.append(title);
		for (const [label] of blocks) menu.append(node("option", label));
		menu.addEventListener("change", () => {
			const block = blocks.find(([label]) => label === menu.value);
			menu.value = "";
			if (!block) return;
			const [, open, close, hint] = block;
			if (mode === "visual") visual.insertBlock(open + hint + close);
			else sourceFormat("\n\n" + open, close + "\n\n", hint);
		});
		return menu;
	}
	function updateTools() {
		toolbar.replaceChildren();
		if (mode === "preview") return;
		if (format.value === "legacy") {
			toolbar.append(
				tool("启用 Markdown 排版", () => {
					format.value = "markdown";
					controls.get("visual").hidden = false;
					controls.get("source").textContent = "源码";
					updateTools();
				}),
			);
			return;
		}
		if (mode === "visual") {
			for (const [label, command] of [
				["粗体", "bold"],
				["斜体", "italic"],
				["删除线", "strikeThrough"],
			]) {
				const button = tool(label, () => {
					const selection = getSelection();
					if (
						!selection.rangeCount ||
						!visual.root.contains(selection.anchorNode) ||
						!visual.root.contains(selection.focusNode)
					) {
						report("请先将光标放在需要排版的段落中。");
						return;
					}
					document.execCommand("styleWithCSS", false, "false");
					document.execCommand(command);
				});
				button.addEventListener("mousedown", (event) => event.preventDefault());
				toolbar.append(button);
			}
			const note = tool("脚注", () => visual.insertFootnote());
			note.addEventListener("mousedown", (event) => event.preventDefault());
			toolbar.append(
				note,
				tool("添加段落", () => visual.appendParagraph()),
				insertMenu(),
			);
			return;
		}
		for (const [label, open, close, hint] of [
			["粗体", "**", "**", "文字"],
			["斜体", "*", "*", "文字"],
			["删除线", "~~", "~~", "文字"],
			["链接", "[", "](https://)", "链接文字"],
			["行内代码", "`", "`", "代码"],
			["行内公式", "$", "$", "x^2"],
		])
			toolbar.append(tool(label, () => sourceFormat(open, close, hint)));
		toolbar.append(tool("脚注", sourceFootnote), insertMenu());
	}

	function sync() {
		if (mode === "visual") area.value = visual.read();
		if (area.value.length > area.maxLength)
			throw new Error("正文最多 12000 个字符。");
	}
	async function switchMode(next) {
		const version = ++generation;
		try {
			if (next === mode) return;
			if (mode === "visual") area.value = visual.read();
			let result;
			if (next !== "source" && format.value === "markdown") {
				const engine = await markdownEngine();
				if (version !== generation) return;
				result = engine.renderMarkdown(area.value, context, next === "visual");
			}
			mode = next;
			visual = next === "visual" ? result : null;
			for (const [key, control] of controls)
				control.setAttribute("aria-pressed", String(key === mode));
			output.replaceChildren();
			area.hidden = mode !== "source";
			output.hidden = !area.hidden;
			if (area.hidden) {
				output.append(result?.root || legacyProse(area.value));
				if (mode === "preview" && !area.value.trim())
					output.append(node("p", "正文为空。"));
			}
			updateTools();
			if (!area.hidden) area.focus();
		} catch (error) {
			report(error.message);
		}
	}
	for (const [key, name] of [
		["source", "源码"],
		["visual", "富文本"],
		["preview", "预览"],
	]) {
		const control = tool(
			key === "source" && format.value === "legacy" ? "文字" : name,
			() => switchMode(key),
		);
		control.setAttribute("aria-pressed", String(key === mode));
		control.hidden = key === "visual" && format.value === "legacy";
		controls.set(key, control);
		modes.append(control);
	}
	output.hidden = true;
	updateTools();
	return {
		sync,
		async insertPhoto(id, caption) {
			if (format.value === "legacy")
				throw new Error("请先在正文编辑器中启用 Markdown 排版，再插入照片。");
			await switchMode("source");
			if (mode !== "source") return;
			const alt = (caption || "照片").replace(/[\\[\]]/g, "\\$&");
			const start = area.selectionStart,
				end = area.selectionEnd;
			const snippet = "\n![" + alt + "](photo:" + id + ")\n";
			if (area.value.length - (end - start) + snippet.length > area.maxLength)
				throw new Error("正文最多 12000 个字符。");
			area.setRangeText(snippet, start, end, "end");
			area.focus();
		},
	};
}
