import assert from "node:assert/strict";
import test from "node:test";
import { Window } from "happy-dom";
import { renderMarkdown } from "../src/components/our-story/markdown.js";
import { createStoryEditor } from "../public/our-story/story-editor.js";
import { renderContent } from "../public/our-story/content.js";

const win = new Window({
	url: "https://story.example/our-story/",
	settings: {
		disableCSSFileLoading: true,
		disableJavaScriptFileLoading: true,
		disableIframePageLoading: true,
	},
});
for (const key of [
	"document",
	"location",
	"history",
	"customElements",
	"Event",
])
	globalThis[key] = win[key];
win.customElements.define(
	"story-markdown-engine",
	class extends win.HTMLElement {
		static load() {
			return { renderMarkdown };
		}
	},
);
const context = {
	photos: [{ id: 8, caption: "合照" }],
	photoPath: (id) => "/api/story/memories/1/photos/" + id,
};
const source = [
	"# Heading",
	"",
	"- [x] **Bold** and *em* and ~~old~~",
	"  - Nested",
	"",
	"| A | B |",
	"| :- | -: |",
	"| C | D |",
	"",
	"> Quoted",
	"",
	"[safe][ref] [blocked](javascript:invalid) [^a] and [^a]",
	"",
	"![owned](photo:8) ![other](photo:7) ![remote](https://images.example/test.png)",
	"",
	"```js",
	"sample()",
	"```",
	"",
	"<b>literal</b>",
	"",
	"[ref]: https://example.com/page",
	"[^a]: Footnote",
].join("\n");

test("GFM uses semantic DOM with no raw HTML or external image requests", () => {
	const { root } = renderMarkdown(source, context);
	assert.equal(root.querySelector("h1").textContent, "Heading");
	for (const tag of [
		"strong",
		"em",
		"del",
		"ul ul",
		"blockquote",
		"input[checked], input",
		"table thead th",
		"table tbody td",
		"pre code",
	])
		assert.ok(root.querySelector(tag), tag);
	assert.equal(root.querySelectorAll("img").length, 1);
	assert.equal(
		root.querySelector("img").getAttribute("src"),
		context.photoPath(8),
	);
	assert.equal(root.querySelector("b"), null);
	assert.ok(root.textContent.includes("<b>literal</b>"));
	assert.equal(root.querySelectorAll("sup a").length, 2);
	assert.equal(root.querySelectorAll("aside a").length, 2);
	assert.equal(root.querySelector('[href^="javascript:"]'), null);
	assert.ok(root.querySelector('a[href="https://example.com/page"]'));
	assert.ok(root.querySelector('a[href="https://images.example/test.png"]'));
});

test("visual editing preserves untouched source; editing a paragraph preserves tables, reference definitions and notes", () => {
	const view = renderMarkdown(source, context, true);
	assert.equal(view.read(), source);
	const heading = view.root.querySelector("h1");
	heading.textContent = "New heading";
	heading.dispatchEvent(new win.Event("input"));
	const updated = view.read();
	const next = renderMarkdown(updated, context).root;
	assert.equal(next.querySelector("h1").textContent, "New heading");
	assert.equal(next.querySelector("td").textContent, "C");
	assert.equal(next.querySelector("sup a").textContent, "[a]");
	assert.ok(next.querySelector('a[href="https://example.com/page"]'));
	assert.equal(next.querySelector("pre code").textContent, "sample()");
	assert.equal(next.querySelector("input").checked, true);
	assert.ok(next.textContent.includes("<b>literal</b>"));
});

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
test("math and syntax highlighting use DOM nodes and preserve original literals", () => {
	const body = [
		"Inline $x^2$ and `$x^2$`.",
		"",
		"$$",
		"\\frac{1}{2}",
		"$$",
		"",
		"```ts title=one",
		"const n: number = 2;",
		"```",
		"",
		"```html",
		'<img src="example.png">',
		"```",
		"",
		"```custom",
		"const n = 2;",
		"```",
		"",
		"$\\includegraphics{https://example.org/private.png}$",
	].join("\n");
	const { root } = renderMarkdown(body);
	assert.ok(root.querySelector(".sc-math-inline msup"));
	assert.ok(root.querySelector(".sc-math-block mfrac"));
	assert.equal(root.querySelector("p code").textContent, "$x^2$");
	assert.equal(
		root.querySelector("pre .sc-token-keyword").textContent,
		"const",
	);
	assert.equal(
		root.querySelectorAll("pre code")[1].textContent,
		'<img src="example.png">',
	);
	assert.equal(root.querySelectorAll("pre code")[2].childElementCount, 0);
	assert.equal(root.querySelector("img, mimage"), null);
	const view = renderMarkdown(body, {}, true);
	assert.equal(view.read(), body);
	const p = view.root.querySelector("p");
	p.append(" More.");
	p.dispatchEvent(new win.Event("input"));
	const code = view.root.querySelector('textarea[aria-label="编辑代码"]');
	code.value = "const n: number = 3;";
	code.dispatchEvent(new win.Event("input"));
	const updated = view.read();
	assert.match(updated, /\$x\^2\$/);
	assert.match(updated, /ts title=one\nconst n: number = 3;/);
	assert.ok(renderMarkdown(updated).root.querySelector("mfrac"));
});

test("visual block insertion, table resizing, tasks and footnotes survive saving", () => {
	const view = renderMarkdown("第一段\n\n最后一段", {}, true);
	document.body.append(view.root);
	const first = view.root.querySelector("p");
	first.focus();
	view.insertBlock("| 项目 | 日期 |\n| --- | --- |\n| A | B |");
	const table = view.root.querySelector("table");
	assert.equal(first.nextElementSibling.querySelector("table"), table);
	const action = (label) =>
		[...view.root.querySelectorAll("button")]
			.find((button) => button.textContent === label)
			.click();
	action("添加一行");
	action("添加一列");
	const cell = table.querySelector("tr:last-child td:last-child");
	cell.textContent = "备注";
	cell.dispatchEvent(new win.Event("input"));
	view.insertBlock("- [ ] 待办");
	const task = view.root.querySelector("input[type=checkbox]");
	task.checked = true;
	task.dispatchEvent(new win.Event("change"));
	const range = document.createRange();
	range.setStart(first.firstChild, 2);
	range.collapse(true);
	document.getSelection().removeAllRanges();
	document.getSelection().addRange(range);
	view.insertFootnote();
	const note = view.root.querySelector("aside p");
	note.textContent = "来自旅行相簿";
	note.dispatchEvent(new win.Event("input"));
	const saved = renderMarkdown(view.read()).root;
	assert.equal(saved.querySelectorAll("th").length, 3);
	assert.equal(saved.querySelectorAll("td").length, 6);
	assert.equal(
		saved.querySelector("tr:last-child td:last-child").textContent,
		"备注",
	);
	assert.equal(saved.querySelector("input").checked, true);
	assert.equal(saved.querySelector("p").textContent, "第一[1]段");
	assert.equal(saved.querySelector("aside p").textContent, "来自旅行相簿");
	view.root.remove();
});

test("old entries keep literal text until Markdown is enabled and new footnotes use distinct labels", async () => {
	const form = document.createElement("form");
	document.body.append(form);
	const body = "日记 $x^2$ [^1]\n\n[^1]: 旧脚注";
	createStoryEditor(form, { id: 7, body }, context, assert.fail, (value) =>
		document.createTextNode(value),
	);
	const click = async (label) => {
		[...form.querySelectorAll("button")]
			.find((b) => b.textContent === label)
			.click();
		await pause();
	};
	await click("预览");
	assert.equal(form.querySelector("math"), null);
	await click("文字");
	await click("启用 Markdown 排版");
	const area = form.querySelector("textarea");
	area.setSelectionRange(2, 2);
	await click("脚注");
	assert.match(area.value, /日记\[\^2\]/);
	await click("预览");
	assert.equal(form.querySelectorAll("aside > div").length, 2);
	assert.ok(form.querySelector("math"));
	form.remove();
});

test("editor source, preview, rich mode and safe album insertion share the saved value", async () => {
	const form = document.createElement("form");
	document.body.append(form);
	const editor = createStoryEditor(
		form,
		{ body: source },
		context,
		assert.fail,
	);
	const click = async (name) => {
		[...form.querySelectorAll("button")]
			.find((b) => b.textContent === name)
			.click();
		await pause();
	};
	const area = form.querySelector("textarea");
	await click("预览");
	assert.ok(area.hidden);
	assert.ok(form.querySelector("table"));
	await click("富文本");
	const heading = form.querySelector("h1");
	heading.textContent = "Updated";
	heading.dispatchEvent(new win.Event("input"));
	editor.sync();
	assert.match(area.value, /# Updated/);
	await click("源码");
	area.setSelectionRange(area.value.length, area.value.length);
	await editor.insertPhoto(8, "name[]");
	const prose = renderMarkdown(area.value, context).root;
	assert.equal(prose.querySelectorAll("img").length, 2);
	assert.equal(prose.querySelectorAll("img")[1].alt, "name[]");
	form.remove();
});

test("direct memory route requests only authorized detail and comments after unlocking", async () => {
	const calls = [];
	let locked = true;
	const record = { id: 1, title: "记忆", locked, visibility: "locked" };
	const api = async (path, options) => {
		calls.push(path);
		if (path === "/memories/1/unlock") {
			assert.deepEqual(options.body, { password: "open" });
			locked = false;
			return {};
		}
		if (path === "/memories/1/comments?page=1") return { page: 1, items: [] };
		assert.equal(path, "/memories/1");
		return locked
			? record
			: {
					...record,
					locked,
					body: source,
					bodyFormat: "markdown",
					photos: context.photos,
					commentsOpen: true,
				};
	};
	const panel = document.createElement("div");
	await renderContent(panel, "memories", { api, memoryId: 1 });
	assert.deepEqual(calls, ["/memories/1"]);
	assert.equal(panel.querySelector("img, .sc-markdown"), null);
	panel.querySelector("input[type=password]").value = "open";
	panel
		.querySelector("form")
		.dispatchEvent(new win.Event("submit", { cancelable: true }));
	await pause();
	assert.deepEqual(calls, [
		"/memories/1",
		"/memories/1/unlock",
		"/memories/1",
		"/memories/1/comments?page=1",
	]);
	assert.equal(panel.querySelectorAll(".sc-photo-open").length, 2);
	assert.ok(panel.querySelector('a[href="#memories"]'));
});
