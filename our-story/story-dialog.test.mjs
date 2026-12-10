import assert from "node:assert/strict";
import test from "node:test";
import { Window } from "happy-dom";
import { confirmStory } from "../public/our-story/story-dialog.js";

test("the story dialog accepts only its explicit confirmation", async (t) => {
	const window = new Window();
	const previous = {
		document: globalThis.document,
		matchMedia: globalThis.matchMedia,
		requestAnimationFrame: globalThis.requestAnimationFrame,
	};
	Object.assign(globalThis, {
		document: window.document,
		matchMedia: () => ({ matches: true }),
		requestAnimationFrame: () => 0,
	});
	t.after(async () => {
		for (const [key, value] of Object.entries(previous)) {
			if (value === undefined) delete globalThis[key];
			else globalThis[key] = value;
		}
		await window.happyDOM.close();
	});

	const text = "删除《<本地测试>》？";
	const first = confirmStory(text);
	let dialog = window.document.querySelector("dialog");
	assert.equal(dialog.querySelector("p").textContent, text);
	assert.equal(dialog.querySelector("p").children.length, 0);
	assert.equal(await confirmStory("第二次确认"), false);
	dialog.dispatchEvent(new window.Event("cancel", { cancelable: true }));
	assert.equal(await first, false);
	assert.equal(window.document.querySelector("dialog"), null);

	const second = confirmStory(text);
	dialog = window.document.querySelector("dialog");
	dialog.querySelector("form").dispatchEvent(
		new window.SubmitEvent("submit", {
			cancelable: true,
			submitter: dialog.querySelector('[value="confirm"]'),
		}),
	);
	assert.equal(await second, true);
	assert.equal(window.document.querySelector("dialog"), null);
});
