import assert from "node:assert/strict";
import test from "node:test";
import { Window } from "happy-dom";
import { readPassage } from "../src/utils/paragraph-selection";
import {
	passageLines,
	passagePages,
} from "../src/utils/paragraph-share-layout";

function fixture(html: string, run: (body: HTMLElement, range: Range) => void) {
	const window = new Window();
	try {
		const doc = window.document as unknown as Document;
		doc.body.innerHTML = html;
		const body = doc.querySelector("article");
		assert.ok(body);
		run(body, doc.createRange());
	} finally {
		void window.close();
	}
}

test("the range identifies the right occurrence, including inline formatting and paragraph breaks", () => {
	fixture(
		"<article><p>第一句。相同。</p><p>第二句。<b>相同</b>。<br>继续</p><p>最后一行</p></article>",
		(body, range) => {
			const from = body.querySelector("b")?.firstChild;
			const to = body.lastElementChild?.firstChild;
			assert.ok(from && to);
			range.setStart(from, 0);
			range.setEnd(to, 2);
			assert.deepEqual(readPassage(body, range), {
				before: "第一句。相同。\n第二句。",
				selected: "相同。\n继续\n最后",
				after: "一行",
			});
		},
	);
});

test("only visible article prose contributes to the passage or context", () => {
	fixture(
		'<article><p>前<button>复制</button><span hidden>隐藏</span><b>选中</b><span style="display:none">隐藏</span>后</p></article><aside>评论</aside>',
		(body, range) => {
			const word = body.querySelector("b");
			assert.ok(word && body.nextSibling);
			range.selectNodeContents(word);
			assert.deepEqual(readPassage(body, range), {
				before: "前",
				selected: "选中",
				after: "后",
			});
			range.collapse(true);
			assert.equal(readPassage(body, range), null);
			range.setEndAfter(body.nextSibling);
			assert.equal(readPassage(body, range), null);
			range.selectNodeContents(body);
			body.hidden = true;
			assert.equal(readPassage(body, range), null);
		},
	);
});

test("preserve inline context and at most one surrounding line on each side", () => {
	const rows = passageLines(
		{ before: "更早\n上文\n甲", selected: "乙丙丁戊", after: "己\n下文\n更晚" },
		3,
		(text) => text.length,
	);
	assert.deepEqual(rows, [
		{ before: "上文", selected: "", after: "" },
		{ before: "甲", selected: "乙丙", after: "" },
		{ before: "", selected: "丁戊", after: "己" },
		{ before: "", selected: "", after: "下文" },
	]);
});

test("long selections survive wrapping and pagination without duplicating text or splitting an emoji", () => {
	const selected = "left👩‍💻right".repeat(40);
	const rows = passageLines(
		{ before: "", selected, after: "\n结尾" },
		6,
		(text) => text.length,
	);
	const pages = passagePages(rows, 10);
	assert.ok(pages.length > 1);
	assert.ok(
		pages.every(
			(page) => page.length <= 10 && page.some((row) => row.selected),
		),
	);
	assert.equal(
		pages
			.flat()
			.map((row) => row.selected)
			.join(""),
		selected,
	);
	assert.equal(rows.filter((row) => row.selected.includes("👩‍💻")).length, 40);
});

test("opening punctuation wraps with its text even at a selection boundary", () => {
	const rows = passageLines(
		{ before: "前文「", selected: "好", after: "」" },
		3,
		(text) => text.length,
	);
	assert.deepEqual(rows, [
		{ before: "前文", selected: "", after: "" },
		{ before: "「", selected: "好", after: "」" },
	]);
});

test("a quote at the very start or end needs no artificial context", () => {
	const isolated = { before: "", selected: "不虚此行", after: "" };
	assert.deepEqual(
		passageLines(isolated, 10, (s) => s.length),
		[isolated],
	);
	assert.deepEqual(
		passageLines({ ...isolated, selected: "" }, 10, (s) => s.length),
		[],
	);
});
