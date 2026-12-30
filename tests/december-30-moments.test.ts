import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { december28Moments } from "../src/config/december28MomentsConfig";
import { december30Moments as batch } from "../src/config/december30MomentsConfig";
import { momentsConfig } from "../src/config/momentsConfig";
import {
	buildActivityFeed,
	getActivityPreview,
} from "../src/utils/activity-feed";

test("December 28–30 posts follow the previous batch without repeating the pinned post", () => {
	const entries = momentsConfig.items;
	const start = entries.indexOf(batch[0]);
	assert.equal(batch.length, 27);
	assert.equal(batch[0].date, "2026-12-30T00:39:24+08:00");
	assert.equal(batch.at(-1)?.date, "2026-12-28T14:10:37+08:00");
	assert.ok(start >= 0);
	assert.deepEqual(entries.slice(start, start + batch.length + 1), [
		...batch,
		december28Moments[0],
	]);
	for (const [index, item] of batch.entries()) {
		assert.ok(item.date > (batch[index + 1] ?? december28Moments[0]).date);
		assert.equal(entries.filter((other) => other.id === item.id).length, 1);
	}

	const timeline = buildActivityFeed([], batch, {
		post: (id) => `/posts/${id}/`,
		moment: (id) => `/moments/#${id}`,
	});
	assert.deepEqual(
		getActivityPreview(timeline).map((item) => item.href),
		batch.slice(0, 14).map((item) => `/moments/#${item.id}`),
	);
});

test("video, shop and photo cards keep their own media and bilingual captions", () => {
	let videos = 0;
	let stickers = 0;
	let photos = 0;
	for (const item of batch) {
		assert.ok(item.contentParts?.length);
		const text = item.contentParts.filter((part) => "text" in part);
		assert.ok(text.every((part) => part.textEn));
		assert.equal(item.content, text.map((part) => part.text).join(""));
		assert.equal(item.contentEn, text.map((part) => part.textEn).join(""));
		const images = [...(item.images ?? [])];
		photos += images.length;
		if (item.media?.type === "bilibili") {
			const bv = item.id.slice("bilibili-".length);
			assert.equal(item.media.url, `https://www.bilibili.com/video/${bv}/`);
			assert.ok(item.media.titleEn && item.media.poster);
			assert.equal(
				item.media.poster.src,
				`/assets/images/moments/${item.id}.webp`,
			);
			images.push(item.media.poster);
			videos++;
		} else if (item.media?.type === "link") {
			assert.equal(item.media.url, "https://b23.tv/2dXGCMs");
			assert.ok(item.media.label && item.media.labelEn);
		} else {
			assert.equal(item.id, "bilibili-dynamic-1287160153434488850");
			assert.equal(images[0].fit, "contain");
		}
		for (const part of item.contentParts) {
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
	assert.deepEqual([videos, photos, stickers], [25, 1, 75]);
	assert.deepEqual(
		batch
			.find((item) => item.id === "bilibili-BV1wLk4zTEU7")
			?.contentParts?.map((part) =>
				"text" in part ? part.text : part.emoji.alt,
			),
		["还真是", "[鸣潮·共鸣与群星_点赞]", "[鸣潮·共鸣与群星_点赞]", "xswl"],
	);
});
