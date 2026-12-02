import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { initContent, handleContent } from "./content.mjs";
import { handlePersonal, initPersonal } from "./personal.mjs";
import { wishDetailRoute } from "./wish-covers.mjs";
import { fail, json, readJson } from "./security.mjs";
import { inspectPhoto, photoLimit } from "../public/our-story/photo-format.js";
import { photoData } from "../public/our-story/photo-upload.js";
import { compressAnimatedWebp } from "../public/our-story/animated-webp.js";
import { resizeGif } from "../public/our-story/gif-resize.js";
import { GifReader, GifWriter } from "../public/our-story/vendor/omggif.js";

// BMP permits padding between its headers and pixel array.
function bitmap(size) {
	const bytes = Buffer.alloc(size);
	bytes.write("BM");
	bytes.writeUInt32LE(size, 2);
	bytes.writeUInt32LE(size - 4, 10);
	bytes.writeUInt32LE(40, 14);
	bytes.writeInt32LE(1, 18);
	bytes.writeInt32LE(1, 22);
	bytes.writeUInt16LE(1, 26);
	bytes.writeUInt16LE(24, 28);
	bytes.writeUInt32LE(4, 34);
	return bytes;
}

test("small files include the exact decimal threshold and ignore untrusted MIME labels", async () => {
	for (const size of [58, photoLimit - 1, photoLimit]) {
		const bytes = bitmap(size);
		assert.equal(
			await photoData(new Blob([bytes], { type: "text/plain" })),
			bytes.toString("base64"),
		);
	}
	assert.equal(inspectPhoto(bitmap(58)).mime, "image/bmp");
	await assert.rejects(
		photoData(new Blob(["<svg/>"], { type: "image/gif" })),
		/有效/,
	);
});

test("over-limit originals are rejected before allocating; missing animation codecs give a useful fallback", async () => {
	await assert.rejects(
		photoData({
			size: 64 * 1024 * 1024 + 1,
			arrayBuffer() {
				assert.fail("original should not be read");
			},
		}),
		/64 MiB/,
	);
	await assert.rejects(
		compressAnimatedWebp(new Uint8Array(), "image/png"),
		/导出为 GIF/,
	);
});

test("shrinking GIF retains per-frame timing, transparency, patches, disposal and loop count", () => {
	const buffer = new Uint8Array(4_000_000);
	const colors = Array.from({ length: 256 }, (_, i) => i * 0x010101);
	const writer = new GifWriter(buffer, 900, 800, { palette: colors, loop: 5 });
	let state = 1;
	for (const [i, disposal] of [1, 2, 3].entries()) {
		const pixels = new Uint8Array(800 * 720);
		for (let j = 0; j < pixels.length; j++) {
			state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
			pixels[j] = state >>> 24;
		}
		writer.addFrame(i * 20, i * 16, 800, 720, pixels, {
			delay: 7 + i * 5,
			transparent: 0,
			disposal,
		});
	}
	const input = buffer.subarray(0, writer.end());
	assert.ok(input.length > photoLimit);
	const result = resizeGif(input);
	assert.ok(result.length <= photoLimit);
	const source = new GifReader(input),
		resized = new GifReader(result);
	assert.equal(resized.numFrames(), 3);
	assert.equal(resized.loopCount(), 5);
	for (let i = 0; i < 3; i++) {
		const original = source.frameInfo(i),
			scaled = resized.frameInfo(i);
		for (const key of ["delay", "transparent_index", "disposal"])
			assert.equal(scaled[key], original[key]);
		const a = new Uint8Array(source.width * source.height * 4);
		const b = new Uint8Array(resized.width * resized.height * 4);
		source.decodeAndBlitFrameRGBA(i, a);
		resized.decodeAndBlitFrameRGBA(i, b);
		for (let y = 0; y < resized.height; y += 11) {
			for (let x = 0; x < resized.width; x += 7) {
				const from =
					4 *
					(Math.floor((y * source.height) / resized.height) * source.width +
						Math.floor((x * source.width) / resized.width));
				const to = 4 * (y * resized.width + x);
				assert.deepEqual(a.subarray(from, from + 4), b.subarray(to, to + 4));
			}
		}
	}
});

test("record uploads and both wish cover routes accept a full-size original and enforce shared storage usage", async (t) => {
	const db = new DatabaseSync(":memory:");
	t.after(() => db.close());
	const sql = {
		exec(query, ...args) {
			const rows = db
				.prepare(query)
				.all(
					...args.map((arg) =>
						arg instanceof ArrayBuffer ? new Uint8Array(arg) : arg,
					),
				);
			return Object.assign(rows, { toArray: () => rows });
		},
	};
	const storage = { transactionSync: (run) => run() };
	initContent(sql);
	initPersonal(sql);
	async function api(handler, path, method, body) {
		const request = new Request("https://example.test" + path, {
			method,
			headers: { "Content-Type": "application/json" },
			body: body && JSON.stringify(body),
		});
		return handler({
			path,
			method,
			request,
			admin: true,
			sql,
			storage,
			fail,
			json,
			input: (limit) => readJson(request, limit),
		});
	}
	const bytes = bitmap(photoLimit),
		base64 = bytes.toString("base64");
	for (const [i, kind] of ["memories", "anniversaries"].entries()) {
		await api(handleContent, "/" + kind, "POST", {
			title: "相册",
			visibility: "public",
			day: "2026-02-14",
			calendar: "solar",
			category: "生日",
		});
		const path = "/" + kind + "/" + (i + 1) + "/photos";
		const { id } = await (
			await api(handleContent, path, "POST", { base64 })
		).json();
		const photo = await api(handleContent, path + "/" + id, "GET");
		assert.equal(photo.headers.get("Content-Type"), "image/bmp");
		assert.deepEqual(Buffer.from(await photo.arrayBuffer()), bytes);
		await assert.rejects(
			api(handleContent, path, "POST", {
				base64: bitmap(photoLimit + 1).toString("base64"),
			}),
			(e) => e.status === 413,
		);
	}
	await api(handlePersonal, "/shop/publish", "POST", {
		title: "封面",
		description: "一张照片",
		mode: "confirm",
		seller: "self",
		price: 5,
		visible: 1,
		listingDays: 1,
		validDays: 1,
		token: crypto.randomUUID(),
		cover: base64,
	});
	await api(wishDetailRoute, "/shop/1/cover", "PUT", { base64 });
	assert.deepEqual(
		Buffer.from(
			await (await api(wishDetailRoute, "/shop/1/cover", "GET")).arrayBuffer(),
		),
		bytes,
	);
	assert.equal(
		sql.exec("SELECT size FROM story_album_size")[0].size,
		3 * photoLimit,
	);
});
