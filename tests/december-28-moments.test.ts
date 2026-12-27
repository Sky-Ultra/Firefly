import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { december20Moments } from "../src/config/december20MomentsConfig";
import { december28Moments as batch } from "../src/config/december28MomentsConfig";
import { momentsConfig } from "../src/config/momentsConfig";

test("public posts from December 20–27 follow the last import without repeating the pinned post", () => {
	assert.equal(batch.length, 64);
	assert.equal(batch[0].date, "2026-12-27T22:47:52+08:00");
	assert.equal(batch.at(-1)?.date, "2026-12-20T16:30:03+08:00");
	const entries = momentsConfig.items;
	const start = entries.indexOf(batch[0]);
	assert.ok(start >= 0);
	assert.deepEqual(entries.slice(start, start + batch.length + 1), [
		...batch,
		december20Moments[0],
	]);
	for (const [index, item] of batch.entries()) {
		assert.ok(item.date > (batch[index + 1] ?? december20Moments[0]).date);
		assert.equal(entries.filter((other) => other.id === item.id).length, 1);
		assert.ok(item.contentParts?.length);
		const text = item.contentParts.filter((part) => "text" in part);
		assert.ok(text.every((part) => part.textEn));
		assert.equal(item.content, text.map((part) => part.text).join(""));
		assert.equal(item.contentEn, text.map((part) => part.textEn).join(""));
	}
});

test("video covers, inline stickers, original photos and unavailable source posts stay distinct", () => {
	let videos = 0;
	let stickers = 0;
	let photos = 0;
	const links: string[] = [];
	for (const item of batch) {
		const images = [...(item.images ?? [])];
		photos += images.length;
		assert.ok(images.every((image) => image.fit === "contain"));
		if (item.media?.type === "bilibili") {
			assert.ok(item.media.titleEn && item.media.poster);
			const bv = item.id.slice("bilibili-".length);
			assert.equal(item.media.url, `https://www.bilibili.com/video/${bv}/`);
			assert.equal(
				item.media.poster.src,
				`/assets/images/moments/${item.id}.webp`,
			);
			images.push(item.media.poster);
			videos++;
		} else if (item.media?.type === "link") {
			assert.ok(item.media.label && item.media.labelEn);
			links.push(item.media.url);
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
	assert.deepEqual([videos, photos, stickers], [60, 2, 219]);
	assert.deepEqual(links, [
		"https://www.bilibili.com/opus/1286486281651486727",
		"https://t.bilibili.com/1286111416880726053",
		"https://t.bilibili.com/1285207223196188694",
	]);
});
