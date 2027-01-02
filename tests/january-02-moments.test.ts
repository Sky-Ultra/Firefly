import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { december30Moments } from "../src/config/december30MomentsConfig";
import { january02Moments as batch } from "../src/config/january02MomentsConfig";
import { momentsConfig } from "../src/config/momentsConfig";
import {
	buildActivityFeed,
	getActivityPreview,
} from "../src/utils/activity-feed";
import { momentKind } from "../src/utils/moments-feed";

test("the New Year batch joins December 30 and previews January 1–2", () => {
	const entries = momentsConfig.items;
	const start = entries.indexOf(batch[0]);
	assert.ok(start >= 0);
	assert.equal(batch.length, 28);
	assert.equal(batch[0].date, "2027-01-02T12:45:22+08:00");
	assert.equal(batch.at(-1)?.date, "2026-12-30T02:30:30+08:00");
	assert.deepEqual(entries.slice(start, start + batch.length + 1), [
		...batch,
		december30Moments[0],
	]);
	for (const [index, item] of batch.entries()) {
		assert.ok(item.date > entries[start + index + 1].date);
		assert.equal(entries.filter((other) => other.id === item.id).length, 1);
	}
	const timeline = buildActivityFeed([], [...batch, december30Moments[0]], {
		post: (id) => `/posts/${id}/`,
		moment: (id) => `/moments/#${id}`,
	});
	assert.deepEqual(
		getActivityPreview(timeline).map((item) => item.href),
		batch.slice(0, 11).map((item) => `/moments/#${item.id}`),
	);
});

test("original photos and illustrated reposts stay in the text filter with their sources in order", () => {
	const text = batch.filter((item) => momentKind(item) === "text");
	assert.deepEqual(
		text.map((item) => item.media?.url),
		[
			undefined,
			"https://www.bilibili.com/opus/1288036666041172147",
			"https://www.bilibili.com/opus/1287943916222414933",
			"https://www.bilibili.com/opus/1287535636674248708",
		],
	);
	assert.deepEqual(
		text.map((item) => item.images?.length),
		[1, 1, 1, 3],
	);
	for (const item of text) {
		if (item.media) {
			assert.ok(
				item.media.type === "link" && item.media.label && item.media.labelEn,
			);
		}
		for (const [index, image] of (item.images ?? []).entries()) {
			const post = item.id.slice("bilibili-dynamic-".length);
			assert.ok(
				image.src.startsWith(
					`/assets/images/moments/bilibili-${post}-${index + 1}.`,
				),
			);
			assert.equal(image.fit, "contain");
			assert.ok(image.width && image.height);
		}
	}
});

test("both languages preserve sticker-only posts, line breaks and the quote around the last sticker", () => {
	let stickers = 0;
	assert.deepEqual(
		batch
			.filter((item) => !item.content)
			.map((item) => item.contentParts?.length),
		[4, 3],
	);
	for (const item of batch) {
		assert.ok(item.contentParts?.length);
		const images = [...(item.images ?? [])];
		if (item.media?.type === "bilibili") {
			assert.ok(item.media.titleEn && item.media.poster);
			assert.equal(
				item.media.url,
				`https://www.bilibili.com/video/${item.id.slice("bilibili-".length)}/`,
			);
			images.push(item.media.poster);
		}
		for (const part of item.contentParts) {
			if ("emoji" in part) {
				images.push(part.emoji);
				stickers++;
			} else {
				assert.ok(part.textEn);
				assert.equal(
					part.text.split("\n").length,
					part.textEn.split("\n").length,
				);
			}
		}
		for (const image of images) {
			assert.ok(image.alt && image.altEn);
			assert.ok(existsSync(new URL(`../public${image.src}`, import.meta.url)));
		}
	}
	assert.equal(stickers, 82);
	assert.deepEqual(
		batch[24].contentParts?.map((p) => ("text" in p ? p.text : p.emoji.alt)),
		[
			"“我们尊重和保护你的隐私”",
			"[鸣潮2周年同人绘画动态表情包_大手]",
			"\n“但是请先让我们看看你的隐私是什么",
			"[鸣潮2周年同人绘画动态表情包_拔刀]",
			"”",
		],
	);
});
