import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { gunzipSync } from "node:zlib";

const release = resolve(import.meta.dirname, "../public/Petalwake");
const read = (file: string) => readFileSync(join(release, file), "utf8");

test("Petalwake includes its subpath entry, runtime modules and original licenses", () => {
	const html = read("index.html");
	assert.match(html, /<title>花迹乘风<\/title>/);
	assert.match(html, /data-pagefind-ignore="all"/);
	assert.match(html, /name="robots" content="noindex, nofollow"/);
	for (const [, file] of html.matchAll(
		/(?:src|href|"three":)\s*=?\s*"([^"#]+)"/g,
	)) {
		assert.ok(file.startsWith("./"), file);
		assert.ok(existsSync(join(release, file)), file);
	}
	assert.match(read("LICENSE"), /Copyright \(c\) 2026 Jacob Miller/);
	assert.match(read("vendor/three/LICENSE"), /MIT License/);
	for (const file of [
		"tools",
		"package.json",
		".env",
		"Launch-Petalwake.cmd",
	]) {
		assert.ok(!existsSync(join(release, file)), file);
	}
});

test("Petalwake keeps terrain and towns loadable within the static asset limit", () => {
	const { n } = JSON.parse(read("assets/terrain/meta.json"));
	const terrain = readFileSync(join(release, "assets/terrain/height.u16.gz"));
	assert.equal(gunzipSync(terrain).byteLength, n * n * 2);
	const { towns } = JSON.parse(read("assets/town/index.json"));
	for (const { id } of towns) {
		assert.ok(existsSync(join(release, `assets/town/${id}.json`)));
		assert.ok(existsSync(join(release, `assets/town/${id}.bin.gz`)));
	}
	assert.match(read("src/world/terrain.js"), /loadReleaseBinary\(/);
	assert.match(read("src/world/town.js"), /loadReleaseBinary\(/);
	for (const entry of readdirSync(release, {
		recursive: true,
		withFileTypes: true,
	})) {
		if (!entry.isFile()) continue;
		const { size } = statSync(join(entry.parentPath, entry.name));
		assert.ok(size > 0 && size <= 25 * 1024 * 1024, entry.name);
	}
});
