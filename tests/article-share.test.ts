import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const file = (path: string) => new URL(`../${path}`, import.meta.url);
const source = (path: string) =>
	existsSync(file(path)) ? readFileSync(file(path), "utf8") : "";

test("both article layouts offer every font size from 12px to 22px without changing the defaults", async () => {
	assert.ok(existsSync(file("src/utils/article-share-layout.ts")));
	const {
		ARTICLE_WIDTHS,
		ARTICLE_FONT_SIZES,
		PHONE_FONT_SIZES,
		DEFAULT_ARTICLE_SHARE,
		PHONE_ARTICLE_SHARE,
	} = await import("../src/utils/article-share-layout");
	assert.deepEqual(ARTICLE_WIDTHS, [480, 600, 760]);
	const sizes = Array.from({ length: 11 }, (_, i) => 12 + i);
	assert.deepEqual(ARTICLE_FONT_SIZES, sizes);
	assert.deepEqual(PHONE_FONT_SIZES, sizes);
	assert.deepEqual(DEFAULT_ARTICLE_SHARE, { width: 600, fontSize: 18 });
	assert.equal(PHONE_ARTICLE_SHARE.fontSize, 17);
});

test("phone presets keep the same 9:19.5 page at three native PNG resolutions", async () => {
	const { ARTICLE_RESOLUTIONS, articlePixels, planArticleSlices } =
		await import("../src/utils/article-share-layout");
	assert.deepEqual(
		ARTICLE_RESOLUTIONS.map((level) => articlePixels(true, 760, level)),
		[
			{ width: 720, height: 1560, scale: 2 },
			{ width: 1080, height: 2340, scale: 3 },
			{ width: 1800, height: 3900, scale: 5 },
		],
	);
	for (const level of ARTICLE_RESOLUTIONS) {
		for (const width of [480, 600, 760]) {
			const pixels = articlePixels(false, width, level);
			assert.equal(pixels.scale, { low: 1, high: 2, ultra: 4 }[level]);
			for (const mobile of [true, false]) {
				const slices = planArticleSlices(
					width,
					21002,
					mobile,
					[],
					pixels.scale,
				);
				assert.equal(
					slices.reduce((sum, page) => sum + page.height, 0),
					21002,
				);
				for (const page of slices) {
					const h = page.height * pixels.scale;
					assert.ok(h <= (mobile ? 4096 : 16000));
					assert.ok(h * pixels.width <= (mobile ? 7_500_000 : 24_000_000));
				}
			}
		}
	}
});

test("phone pages split in the gaps between lines and keep an illustration whole", async () => {
	const { planPhonePages, PHONE_ARTICLE_SHARE } = await import(
		"../src/utils/article-share-layout"
	);
	const { height, top, bottom } = PHONE_ARTICLE_SHARE;
	const limit = height - top - bottom;
	assert.deepEqual(planPhonePages(123, []), [{ top: 0, height: 123 }]);
	const lines = Array.from({ length: 150 }, (_, i) => ({
		top: 4 + i * 30,
		bottom: 27 + i * 30,
	}));
	const bands = [
		...lines,
		{ top: 688, bottom: 714 },
		{ top: 1084, bottom: 1600 },
	];
	const slices = planPhonePages(4500, bands);
	let cursor = 0;
	for (const page of slices) {
		assert.equal(page.top, cursor);
		assert.ok(page.height > 0 && page.height <= limit);
		cursor += page.height;
		assert.ok(
			bands.every((line) => line.top >= cursor || line.bottom <= cursor),
		);
	}
	assert.equal(cursor, 4500);
});

test("download all stores every PNG byte for byte in a single sorted, flat ZIP", async () => {
	const { articleArchive, articleFileBase, articleImageName } = await import(
		"../src/utils/article-share-download"
	);
	const { unzipSync } = await import("fflate");
	const base = articleFileBase("标题/一\\二: *", true);
	assert.doesNotMatch(base, /[\\/:*]/);
	assert.equal(articleImageName("post-full", 0, 1), "post-full.png");
	assert.equal(articleImageName(base, 0, 12), `${base}-01.png`);
	const images = Array.from({ length: 101 }, (_, i) => ({
		blob: new Blob([Uint8Array.of(137, 80, 78, 71, i)]),
	}));
	const job = new AbortController();
	const zip = await articleArchive(base, images, job.signal);
	assert.equal(zip.type, "application/zip");
	const entries = unzipSync(new Uint8Array(await zip.arrayBuffer()));
	assert.equal(Object.keys(entries).length, images.length);
	for (const [i, name] of Object.keys(entries).sort().entries()) {
		assert.equal(name, articleImageName(base, i, images.length));
		assert.deepEqual(
			entries[name],
			new Uint8Array(await images[i].blob.arrayBuffer()),
		);
	}
	job.abort();
	await assert.rejects(articleArchive(base, images, job.signal), {
		name: "AbortError",
	});
});

test("article image text elements independently honor both visibility choices", async () => {
	const module = await import("../src/utils/article-share-layout");
	assert.equal(typeof module.getArticleShareMetadata, "function");
	const options = {
		siteTitle: "Sky",
		author: "Sky",
		date: "2026-10-23",
		url: "https://example.com/post/",
	};
	assert.deepEqual(
		module.getArticleShareMetadata({
			...options,
			showLink: true,
			showAuthorDate: true,
		}),
		{ meta: "Sky · 2026-10-23", footer: "Sky\nhttps://example.com/post/" },
	);
	assert.deepEqual(
		module.getArticleShareMetadata({
			...options,
			showLink: false,
			showAuthorDate: true,
		}),
		{ meta: "Sky · 2026-10-23", footer: "Sky" },
	);
	assert.deepEqual(
		module.getArticleShareMetadata({
			...options,
			showLink: true,
			showAuthorDate: false,
		}),
		{ meta: "", footer: "https://example.com/post/" },
	);
	assert.deepEqual(
		module.getArticleShareMetadata({
			...options,
			showLink: false,
			showAuthorDate: false,
		}),
		{ meta: "", footer: "" },
	);
});

test("both checkbox choices are applied on regeneration and reset to the recommended defaults", () => {
	const article = source("src/components/misc/FullArticleShare.svelte");
	for (const option of ["showLink", "showAuthorDate"]) {
		assert.match(article, new RegExp(`bind:checked=\\{${option}\\}`));
		assert.equal(
			(article.match(new RegExp(`${option} = true`, "g")) ?? []).length,
			2,
		);
	}
	assert.match(article, /显示底部网页链接/);
	assert.match(article, /显示作者与时间/);
	const renderer = source("src/utils/article-share-renderer.ts");
	assert.match(renderer, /if \(metadata\.meta\)/);
	assert.match(renderer, /if \(metadata\.footer\)/);
});

test("long images split without missing or overlapping pixels and never silently shrink text", async () => {
	assert.ok(existsSync(file("src/utils/article-share-layout.ts")));
	const { planArticleSlices } = await import(
		"../src/utils/article-share-layout"
	);
	assert.deepEqual(planArticleSlices(600, 3000, false), [
		{ top: 0, height: 3000 },
	]);
	for (const mobile of [true, false]) {
		const slices = planArticleSlices(760, 23871, mobile);
		assert.ok(slices.length > 1);
		assert.equal(slices[0].top, 0);
		assert.equal(
			slices.reduce((sum, slice) => sum + slice.height, 0),
			23871,
		);
		for (let index = 1; index < slices.length; index++)
			assert.equal(
				slices[index].top,
				slices[index - 1].top + slices[index - 1].height,
			);
		assert.ok(
			slices.every((slice) => slice.height * 2 <= (mobile ? 4096 : 16000)),
		);
	}
});

test("full article export clones only the visible unlocked reading body and cleans up", () => {
	const renderer = source("src/utils/article-share-renderer.ts");
	assert.match(renderer, /data-reading-body/);
	assert.match(renderer, /getClientRects/);
	assert.match(renderer, /cloneNode\(true\)/);
	assert.match(renderer, /document\.fonts\.ready/);
	assert.match(renderer, /finally/);
	assert.match(renderer, /\.remove\(\)/);
	assert.match(renderer, /domToBlob/);
	assert.doesNotMatch(renderer, /QRCode|weserv|toDataURL/);
});

test("offscreen positioning is on an uncaptured parent, never baked into the exported bitmap", () => {
	const css = source("src/styles/article-share.css");
	assert.doesNotMatch(css, /\.article-export-viewport\s*\{[^}]*left:\s*-/s);
	assert.match(
		source("src/utils/article-share-renderer.ts"),
		/stage\.append\(viewport\)/,
	);
});

test("export tables override the reader's max-content width and let long paths wrap", () => {
	const css = source("src/styles/article-share.css");
	assert.match(css, /width:\s*100%\s*!important/);
	assert.match(css, /min-width:\s*0\s*!important/);
	assert.match(css, /td code[^}]*white-space:\s*normal\s*!important/s);
});

test("ordinary poster remains the default and article mode has controls and a return action", () => {
	const poster = source("src/components/misc/SharePoster.svelte");
	const article = source("src/components/misc/FullArticleShare.svelte");
	assert.match(poster, /let shareMode.*"poster"/);
	assert.match(poster, /FullArticleShare/);
	assert.match(poster, /全文长图/);
	assert.match(article, /DEFAULT_ARTICLE_SHARE/);
	assert.match(article, /getNextPosterCover/);
	assert.match(article, /URL\.revokeObjectURL/);
	assert.match(article, /AbortController/);
	assert.match(article, /JellyHover/);
	assert.match(poster, /registerJellyHover/);
});

test("elastic links use a slower entry and exit without changing reduced-motion behavior", () => {
	const css = source("src/styles/elastic-links.css");
	assert.match(css, /transform 650ms/);
	assert.match(css, /transform 400ms/);
	assert.match(css, /prefers-reduced-motion/);
});
