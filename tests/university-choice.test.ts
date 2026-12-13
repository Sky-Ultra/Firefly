import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import sharp from "sharp";

const root = resolve(import.meta.dirname, "../public/UniversityChoice");
const read = (name: string) => readFileSync(resolve(root, name), "utf8");
const page = read("index.html");

test("Zhixiao loads from its own folder and stays out of site search", () => {
	assert.match(page, /data-pagefind-ignore="all"/);
	assert.match(page, /name="robots" content="noindex, nofollow"/);
	for (const [, url] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
		assert.ok(url.startsWith("/UniversityChoice/"), url);
		assert.ok(existsSync(resolve(root, `..${url}`)), url);
	}
	const entry = page.match(/src="\/UniversityChoice\/(assets\/[^"]+\.js)"/);
	assert.ok(entry);
	const code = read(entry[1]);
	assert.match(code, /返回 Firefly/);
	assert.match(code, /zhixiao-saved/);
	assert.match(code, /zhixiao-compare/);
	for (const id of [
		"chongqing-normal-university",
		"hk-cuhk",
		"south-china-agricultural-university",
	]) {
		assert.ok(code.includes(id), id);
	}
	for (const path of [
		"src",
		".cache",
		".env",
		"node_modules",
		"package.json",
	]) {
		assert.ok(!existsSync(resolve(root, path)), path);
	}
});

test("Zhixiao keeps its own responsive gallery and original 4K landscape choices", async () => {
	const gallery = resolve(root, "entry-wallpapers");
	const images = readdirSync(gallery).filter((name) =>
		/^(wide|tall)-\d+\.webp$/.test(name),
	);
	for (const prefix of ["wide-", "tall-"]) {
		assert.ok(images.filter((name) => name.startsWith(prefix)).length >= 4);
	}
	for (const image of images) {
		const full = await sharp(resolve(gallery, image)).metadata();
		const small = await sharp(
			resolve(gallery, image.replace(".webp", "-s.webp")),
		).metadata();
		assert.ok(small.width < full.width && small.height < full.height);
		if (image.startsWith("wide-")) {
			assert.ok(full.width >= 3840 && full.height >= 2160, image);
			assert.ok(full.width > full.height);
		} else assert.ok(full.height > full.width);
	}
	assert.ok(
		readdirSync(resolve(root, "home-wallpapers")).some((name) =>
			name.endsWith(".webp"),
		),
	);
});
