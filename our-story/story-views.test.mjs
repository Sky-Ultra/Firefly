import assert from "node:assert/strict";
import test from "node:test";
import { Window } from "happy-dom";
import { renderContent } from "../public/our-story/content.js";

function documentForTest(t) {
	const window = new Window({ url: "https://example.test/our-story/" });
	const previous = {};
	for (const key of ["document", "history", "location"]) {
		previous[key] = globalThis[key];
		globalThis[key] = window[key];
	}
	t.after(async () => {
		for (const [key, value] of Object.entries(previous)) {
			if (value === undefined) delete globalThis[key];
			else globalThis[key] = value;
		}
		await window.happyDOM.close();
	});
	return window.document.body;
}

test("changing categories keeps focus and ignores a late response from the previous list", async (t) => {
	const panel = documentForTest(t);
	const stale = Promise.withResolvers();
	const empty = { page: 1, more: false, items: [] };
	await renderContent(panel, "manage-content", {
		admin: true,
		api: (path) =>
			path === "/anniversaries?page=1" ? stale.promise : Promise.resolve(empty),
	});
	const tabs = panel.querySelector(".sc-tabs");
	const [, anniversaries, moderation] = tabs.querySelectorAll("button");
	anniversaries.click();
	moderation.focus();
	moderation.click();
	await Promise.resolve();
	assert.equal(panel.querySelector(".sc-tabs"), tabs);
	assert.equal(panel.ownerDocument.activeElement, moderation);
	assert.equal(moderation.getAttribute("aria-pressed"), "true");
	assert.equal(anniversaries.getAttribute("aria-pressed"), "false");
	assert.equal(
		panel.querySelector(".sc-collection").dataset.kind,
		"moderation",
	);
	stale.reject(new Error("late error"));
	await Promise.resolve();
	assert.equal(panel.querySelector(".sc-status").textContent, "");
	assert.equal(panel.querySelectorAll(".sc-collection").length, 1);
	assert.equal(
		panel.querySelector(".sc-collection").dataset.kind,
		"moderation",
	);
});

test("a locked memory card never loads its photo or renders its private summary", async (t) => {
	const panel = documentForTest(t);
	const item = {
		id: 1,
		title: "日记",
		day: "2026-12-01",
		cover: 8,
		summary: "私密摘要",
		locked: true,
	};
	await renderContent(panel, "memories", {
		admin: false,
		api: async () => ({ page: 1, more: false, items: [item] }),
	});
	const card = panel.querySelector(".sc-locked");
	assert.equal(card.querySelector("img"), null);
	assert.ok(!card.textContent.includes(item.summary));
	assert.equal(card.querySelector("a").hash, "#memories/1");
	assert.equal(card.querySelector("time").dateTime, item.day);
});

test("switching replies or turning a page preserves unsent letters separately", async (t) => {
	const panel = documentForTest(t);
	const note = { id: 8, name: "海风", body: "晚上好", created: 12340000 };
	const deliveries = [];
	await renderContent(panel, "messages", {
		admin: false,
		api: async (path, request) => {
			if (request) {
				deliveries.push(request.body);
				return { approved: false };
			}
			const page = path.endsWith("2") ? 2 : 1;
			return { page, items: [note], more: page === 1 };
		},
	});
	function input(selector, value) {
		const field = panel.querySelector(selector);
		field.value = value;
		field.dispatchEvent(new panel.ownerDocument.defaultView.Event("input"));
	}
	const click = (label) =>
		[...panel.querySelectorAll("button")]
			.find((b) => b.textContent === label)
			.click();
	input("input", "潮汐");
	input("textarea", "先写到这里");
	panel.querySelector("textarea").setSelectionRange(1, 3);
	click("回复");
	await Promise.resolve();
	assert.equal(
		panel.querySelector(".sc-reply-context blockquote").textContent,
		note.body,
	);
	assert.equal(
		panel.ownerDocument.activeElement,
		panel.querySelector("textarea"),
	);
	assert.equal(panel.querySelector("input").value, "潮汐");
	assert.equal(panel.querySelector("textarea").value, "");
	input("textarea", "你也好");
	click("取消回复");
	await Promise.resolve();
	assert.equal(panel.querySelector(".sc-reply-context"), null);
	assert.equal(panel.querySelector("textarea").value, "先写到这里");
	assert.equal(panel.querySelector("textarea").selectionStart, 1);
	assert.equal(panel.querySelector("textarea").selectionEnd, 3);
	click("下一页");
	await Promise.resolve();
	assert.equal(panel.querySelector("textarea").value, "先写到这里");
	click("回复");
	assert.equal(panel.querySelector("textarea").value, "你也好");
	click("提交回复");
	await new Promise((resolve) => setImmediate(resolve));
	assert.deepEqual(deliveries, [{ name: "潮汐", body: "你也好", parentId: 8 }]);
	assert.equal(panel.querySelector("textarea").value, "先写到这里");
	assert.ok(panel.querySelector(".sc-receipt.sc-delivered"));
	click("回复");
	assert.equal(panel.querySelector("textarea").value, "");
});

test("returning from a detail opens the originating page even from a new hash entry", async (t) => {
	const panel = documentForTest(t);
	const calls = [];
	await renderContent(panel, "memories", {
		admin: false,
		returnPage: 3,
		api: async (route) => {
			calls.push(route);
			return {
				items: [{ id: 42, title: "海风", day: "2026-12-01" }],
				page: 3,
				more: false,
			};
		},
	});
	assert.deepEqual(calls, ["/memories?page=3"]);
	assert.equal(panel.querySelector(".sc-grid").dataset.listPage, "3");
	assert.equal(panel.querySelector(".sc-card a").hash, "#memories/42");
});
