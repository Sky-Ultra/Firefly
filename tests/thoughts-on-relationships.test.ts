import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";

test("the relationship essay renders the Word paragraphs, pauses and three quotations in both languages", async () => {
	const processor = await createMarkdownProcessor({ syntaxHighlight: false });
	for (const file of [
		"posts/thoughts-on-relationships.md",
		"translations/thoughts-on-relationships.en.md",
	]) {
		const source = readFileSync(
			new URL(`../src/content/${file}`, import.meta.url),
			"utf8",
		);
		const { code } = await processor.render(
			source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, ""),
		);
		// Count the epigraph's hard breaks as lines, keeping it inside one quotation.
		const runs = code.split(
			/<div class="word-paragraph-gap" data-empty-paragraphs="(\d+)"[^>]*><\/div>/,
		);
		const layout = runs.map((run, i) =>
			i % 2 ? -Number(run) : (run.match(/<(?:p|h2|br)\b/g)?.length ?? 0),
		);
		// Positive values count paragraphs, negative values count blank lines in the draft.
		assert.deepEqual(
			layout,
			[
				1, -1, 1, -1, 5, -1, 3, -1, 5, -1, 4, -2, 1, -1, 7, -1, 1, -1, 3, -1, 1,
				-1, 1, -2, 5, -3, 2, -1, 4, -1, 1, -1, 1, -1, 2, -1, 1,
			],
			file,
		);
		const quotes = [...code.matchAll(/<blockquote>([\s\S]*?)<\/blockquote>/g)];
		assert.equal(quotes.length, 3, file);
		assert.equal(quotes[0][1].match(/<br\b/g)?.length, 4, file);
		for (const i of [1, 2])
			assert.match(quotes[i][1], /<mark class="theme-highlight">/, file);
	}
});
