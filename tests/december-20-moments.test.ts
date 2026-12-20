import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { december20Moments as batch } from "../src/config/december20MomentsConfig";
import { momentsConfig } from "../src/config/momentsConfig";

test("December 13–20 includes each selected moment once in publication order", () => {
	assert.equal(batch.length, 79);
	assert.equal(batch[0].date, "2026-12-20T13:43:46+08:00");
	assert.equal(batch.at(-1)?.date, "2026-12-13T20:46:43+08:00");
	for (const [index, item] of batch.entries()) {
		assert.ok(!index || batch[index - 1].date > item.date);
		assert.equal(
			momentsConfig.items.filter((entry) => entry.id === item.id).length,
			1,
		);
		assert.ok(item.contentParts?.length);
		const text = item.contentParts.filter((part) => "text" in part);
		assert.equal(item.content, text.map((part) => part.text).join(""));
		assert.equal(item.contentEn, text.map((part) => part.textEn).join(""));
	}
	assert.equal(batch.filter((item) => item.content === "唉……辛酸").length, 1);
	assert.ok(
		batch.some((item) =>
			item.content.endsWith("普遍都有学科壁垒跨专业很难玩的转。"),
		),
	);
});

test("video covers, inline emoji and photos remain local and bilingual, including the mixed post", () => {
	let videos = 0;
	let photos = 0;
	let stickers = 0;
	for (const item of batch) {
		const images = [...(item.images || [])];
		photos += images.length;
		if (item.media?.type === "bilibili") {
			assert.ok(item.media.titleEn && item.media.poster);
			assert.equal(
				item.media.url,
				`https://www.bilibili.com/video/${item.id.slice("bilibili-".length)}/`,
			);
			images.push(item.media.poster);
			videos++;
		}
		for (const part of item.contentParts ?? []) {
			if ("emoji" in part) {
				images.push(part.emoji);
				stickers++;
			}
		}
		for (const image of images) {
			assert.ok(image.alt && image.altEn);
			assert.match(image.src, /^\/assets\/(?:images|emojis)\/moments\//);
			assert.ok(existsSync(new URL(`../public${image.src}`, import.meta.url)));
		}
	}
	assert.deepEqual([videos, photos, stickers], [76, 5, 218]);
	assert.equal(
		batch.find((item) => item.id === "bilibili-BV1J2CBzqEo8")?.images?.length,
		1,
	);
});
