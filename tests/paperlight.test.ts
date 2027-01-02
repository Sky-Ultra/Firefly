import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Window } from "happy-dom";
import {
	markdown,
	plain,
	readDocument,
	readMarkdown,
} from "../tools/paperlight/documents.js";
import { markerInk, wordParagraph } from "../tools/paperlight/highlights.js";
import {
	bodyStats,
	defaults,
	dimensions,
	formats,
	HOME,
	headerDefaults,
	headerItems,
	metadata,
	paginate,
	resolveLink,
} from "../tools/paperlight/layout.js";
import {
	matchesTemplate,
	photoPatch,
	preferredTemplate,
	readTemplates,
	TEMPLATE_KEY,
	templateModes,
	templatePhoto,
	templateValues,
	updateTemplates,
} from "../tools/paperlight/templates.js";
import {
	phoneMargins,
	printVariables,
	quickStyle,
	sizeFields,
	sizeLimits,
} from "../tools/paperlight/typesetting.js";

function templateStore(raw: string | null = null) {
	let value = raw;
	return {
		getItem(key: string) {
			assert.equal(key, TEMPLATE_KEY);
			return value;
		},
		setItem(key: string, next: string) {
			assert.equal(key, TEMPLATE_KEY);
			value = next;
		},
	};
}

const draft = {
	...defaults,
	...headerDefaults,
	mode: "phone",
	byline: true,
	qr: true,
	articleQR: false,
	phoneFont: 29,
	font: 32,
	posterFont: 20,
	pageEdge: "top",
	showParagraphs: true,
	crop: 140,
	x: 32,
	y: 67,
	highlights: "custom",
	marker: "#ffee99",
	cover: "blob:private",
	customCover: "blob:private",
	avatar: "data:image/png,private",
	custom: "https://private.example",
	title: "private title",
	body: "private body",
	author: "private author",
	headerNote: "private note",
	assets: new Map(),
};

test("Each image format supports multiple layouts, without persisting document data", () => {
	const store = templateStore();
	for (const mode of templateModes) {
		for (const name of ["小夜灯", "阅读"]) {
			const doc = { ...draft, mode };
			updateTemplates(
				{
					type: "create",
					doc,
					name,
					photo: templatePhoto(doc, []),
					prefer: mode === "phone" && name === "阅读",
				},
				store,
			);
		}
	}
	const { items } = readTemplates(store);
	assert.equal(items.length, 6);
	assert.doesNotMatch(
		JSON.stringify(items),
		/private|https:|data:image|blob:|assets|customCover/,
	);
	for (const item of items) {
		const { mode, values } = item;
		assert.equal(item.photo, null);
		assert.equal(values.marker, "#ffee99");
		assert.equal(values.showParagraphs, true);
		assert.equal(values.pageEdge, mode === "phone" ? "top" : undefined);
		assert.equal(values.phoneFont, mode === "phone" ? 29 : undefined);
		assert.equal(values.font, mode === "long" ? 32 : undefined);
		assert.equal(values.posterFont, mode === "poster" ? 20 : undefined);
		assert.ok(matchesTemplate(item, { ...draft, mode, body: "另一篇" }, []));
	}
	assert.equal(preferredTemplate(store).mode, "phone");
	assert.equal(preferredTemplate(store).name, "阅读");
	assert.throws(() => templateValues({ ...draft, mode: "text" }));
	assert.throws(
		() =>
			updateTemplates(
				{ type: "create", doc: draft, name: " 阅读 ", photo: null },
				store,
			),
		/同名/,
	);
});

test("Template changes are explicit, keep their ID and never overwrite other formats", () => {
	const store = templateStore();
	const create = { type: "create", doc: draft, name: "晚间", photo: "" };
	const { id } = updateTemplates(create, store).items[0];
	updateTemplates(
		{ ...create, doc: { ...draft, mode: "poster" }, prefer: true },
		store,
	);
	assert.equal(preferredTemplate(store).mode, "poster");
	updateTemplates({ type: "prefer", id }, store);
	updateTemplates({ type: "rename", id, name: "夜读" }, store);
	const doc = { ...draft, phoneFont: 40 };
	assert.equal(preferredTemplate(store).values.phoneFont, 29);
	assert.throws(
		() =>
			updateTemplates(
				{ type: "replace", id, doc: { ...doc, mode: "long" }, photo: null },
				store,
			),
		/版式不同/,
	);
	updateTemplates({ type: "replace", id, doc, photo: "风景.jpg" }, store);
	assert.equal(preferredTemplate(store).name, "夜读");
	assert.equal(preferredTemplate(store).values.phoneFont, 40);
	const covers = [{ id: "风景.jpg", url: "/new-filename.jpg" }];
	assert.deepEqual(photoPatch(preferredTemplate(store).photo, covers), {
		cover: covers[0].url,
	});
	assert.equal(templatePhoto({ cover: covers[0].url }, covers), "风景.jpg");
	assert.deepEqual(photoPatch("风景.jpg", []), {});
	assert.deepEqual(photoPatch("", covers), { cover: "" });
	assert.deepEqual(photoPatch(null, covers), {});
	updateTemplates({ type: "delete", id }, store);
	assert.equal(preferredTemplate(store), undefined);
	assert.equal(readTemplates(store).items.length, 1);
	assert.throws(() => updateTemplates({ type: "prefer", id }, store), /移除/);
});

test("Invalid or inaccessible template storage never replaces saved data or blocks import", () => {
	const save = { type: "create", doc: draft, name: "阅读", photo: null };
	const store = templateStore();
	for (const raw of [
		"bad JSON",
		JSON.stringify({
			items: [
				{
					id: "x",
					name: "A",
					mode: "phone",
					photo: null,
					values: { ...draft, phoneFont: 400 },
				},
			],
		}),
	]) {
		store.setItem(TEMPLATE_KEY, raw);
		assert.ok(readTemplates(store).error);
		assert.equal(preferredTemplate(store), undefined);
		assert.throws(() => updateTemplates(save, store), /读取/);
		assert.equal(store.getItem(TEMPLATE_KEY), raw);
	}
	const deny = () => {
		throw new Error("denied");
	};
	assert.ok(readTemplates({ getItem: deny }).error);
	assert.throws(
		() => updateTemplates(save, { getItem: () => null, setItem: deny }),
		/存储/,
	);
	assert.throws(
		() =>
			updateTemplates(
				{ ...save, photo: "https://example.com/" },
				templateStore(),
			),
		/无效/,
	);
});

test("The standalone annual essay includes the complete article and editable highlights", () => {
	const sample = readFileSync(
		new URL("../tools/paperlight/sample.md", import.meta.url),
		"utf8",
	);
	const article = readMarkdown(sample.replaceAll("\r", ""), "sample");
	assert.equal(article.title, "2026年度自述：On The Journey(不虚此行)");
	assert.equal(article.author, "Sky");
	assert.equal(article.date, "2026-12-31");
	const tree = markdown(article.body);
	assert.deepEqual(bodyStats(tree, 200), {
		words: 3859,
		minutes: 19,
		paragraphs: 49,
	});
	assert.equal(JSON.stringify(tree).match(/"type":"highlight"/g)?.length, 44);
	assert.doesNotMatch(plain(tree), /word-paragraph-gap|<span|<mark|==/);
	assert.match(plain(tree).trim(), /谢谢\.$/);
});

test("Phone, long and poster typography can be tuned independently", () => {
	const doc = {
		...defaults,
		...quickStyle("phone", "large"),
		...quickStyle("long", "compact"),
	};
	assert.deepEqual(sizeLimits.phoneFont, [10, 40]);
	assert.deepEqual(sizeLimits.font, [10, 40]);
	assert.equal(doc[sizeFields("phone").body], 24);
	assert.equal(doc[sizeFields("long").body], 14);
	assert.equal(doc[sizeFields("poster").body], defaults.posterFont);
	for (const mode of ["phone", "long", "poster"]) {
		const fields = sizeFields(mode);
		const css = printVariables({
			...doc,
			mode,
			tracking: 4,
			indent: 2,
			phoneSummary: 29,
		});
		assert.equal(css["--title-size"], `${doc[fields.title]}px`);
		assert.equal(css["--gutter"], `${doc[fields.inset]}px`);
		assert.equal(css["--tracking"], "0.04em");
		assert.equal(css["--indent"], "2em");
		if (mode === "phone") assert.equal(css["--summary-size"], "29px");
	}
});

test("Numbered margins protect either edge without changing the 9:19.5 canvas", () => {
	const doc = { ...defaults, phoneTop: 12, phoneBottom: 16 };
	assert.deepEqual(phoneMargins(doc), { top: 12, bottom: 38 });
	assert.deepEqual(phoneMargins({ ...doc, pageEdge: "top" }), {
		top: 38,
		bottom: 16,
	});
	assert.deepEqual(phoneMargins({ ...doc, pageNumbers: false }), {
		top: 12,
		bottom: 16,
	});
	const margins = { top: 80, bottom: 80 };
	const slices = paginate(1600, [], "phone", 360, 5, true, margins);
	assert.deepEqual(slices, [
		{ top: 0, height: 620 },
		{ top: 620, height: 620 },
		{ top: 1240, height: 360 },
	]);
});

test("The default highlight follows the pink site theme without reading site preferences", () => {
	assert.equal(defaults.accent, "oklch(0.70 0.14 360)");
	assert.equal(defaults.highlights, "theme");
	const style = readFileSync("tools/paperlight/print.css", "utf8");
	assert.match(style, /color-mix\(in srgb, var\(--ink\) 23%, white\)/);
});

test("The header counts only rendered text and updates the time when the speed changes", () => {
	const source = markdown(
		"==天亮== **了**\n\n[Hello](https://example.org/title) world ![photo](local:figure-1)",
	);
	assert.deepEqual(bodyStats(source, 200), {
		words: 5,
		minutes: 1,
		paragraphs: 2,
	});
	assert.deepEqual(bodyStats(markdown(""), 200), {
		words: 0,
		minutes: 0,
		paragraphs: 0,
	});
	const long = markdown("晨".repeat(600));
	assert.equal(bodyStats(long, 200).minutes, 3);
	assert.equal(bodyStats(long, 300).minutes, 2);
	const doc = {
		...headerDefaults,
		category: "手记",
		headerNote: "杭州",
		author: "Sky",
		date: "2026-12-30",
		mode: "long",
	};
	const stats = bodyStats(long, 200);
	assert.deepEqual(
		headerItems(doc, stats).map(({ text }) => text),
		["手记", "2026-12-30", "600 字", "约 3 分钟", "杭州"],
	);
	assert.deepEqual(
		headerItems(
			{
				...doc,
				mode: "poster",
				showWords: false,
				showMinutes: false,
				showAuthor: true,
				showParagraphs: true,
			},
			stats,
		).map(({ text }) => text),
		["手记", "Sky", "1 段", "杭州"],
	);
	assert.deepEqual(headerItems({ ...doc, showHeader: false }, stats), []);
});

test("Word keeps a continuous highlight through nested character styles and respects run overrides", async () => {
	const browser = new Window();
	try {
		// happy-dom's XML namespace wildcard doesn't match unprefixed elements.
		function xml(source: string) {
			const doc = new browser.DOMParser().parseFromString(
				source,
				"application/xml",
			);
			return Object.assign(doc.documentElement, {
				getElementsByTagNameNS(_ns: string, tag: string) {
					return doc.getElementsByTagName(tag);
				},
			});
		}
		const styles = xml(
			'<styles><style styleId="Base"><rPr><b/><i/></rPr></style>' +
				'<style styleId="Key"><basedOn val="Base"/><rPr><u val="single"/></rPr></style></styles>',
		);
		const paragraph = xml(
			"<p>" +
				'<r><rPr><highlight val="yellow"/></rPr><t>在</t></r>' +
				'<r><rPr><rStyle val="Key"/><highlight val="yellow"/></rPr><t>日落</t></r>' +
				'<r><rPr><highlight val="yellow"/></rPr><t>之前</t></r>' +
				'<r><rPr><rStyle val="Key"/><i val="false"/><strike/><shd fill="F6BBCC"/></rPr><t>等你。</t></r>' +
				"<del><r><t>已删除的修订</t></r></del></p>",
		);
		const source = wordParagraph(
			styles,
			(run: Element) => run.textContent,
		)(paragraph);
		assert.equal(
			source,
			'<mark data-color="#FFFF00">在<b><i><u>日落</u></i></b>之前</mark>' +
				'<mark data-color="#F6BBCC"><b><u><s>等你。</s></u></b></mark>',
		);
		const tree = markdown(source);
		assert.equal(tree.children[0].children[0].type, "highlight");
		assert.equal(tree.children[0].children[1].color, "#F6BBCC");
		assert.equal(plain(tree), "在日落之前等你。");
		assert.equal(markerInk("#000080"), "#fff");
		assert.equal(markerInk("#FFFF00"), "inherit");
	} finally {
		await browser.happyDOM.close();
	}
});

test("Markdown recognizes the site's highlights and safe editing shortcuts", () => {
	const source = readMarkdown(
		'---\ntitle: 春天\nauthor: Sky\npublished: 2026-12-29T12:00:00\n---\n# 春天\n\n<mark class="theme-highlight">花</mark>与==**光**==',
		"test",
	);
	assert.equal(source.title, "春天");
	assert.equal(source.date, "2026-12-29");
	assert.equal(source.author, "Sky");
	const tree = markdown(source.body);
	assert.equal(plain(tree), "花与光");
	assert.equal(tree.children[0].children[2].children[0].type, "strong");
	assert.equal(plain(markdown("==还没写完")), "==还没写完");
	assert.equal(plain(markdown("**原样**", false)), "**原样**");
	assert.equal(
		plain(markdown('<mark onclick="alert(1)">文字</mark>')),
		'<mark onclick="alert(1)">文字</mark>',
	);
});

test("Text imports preserve literal formatting and reject unsupported files", async () => {
	const txt = await readDocument(
		new File(["原文\r\n**不是粗体**"], "日记.TXT"),
	);
	assert.equal(txt.title, "日记");
	assert.equal(txt.body, "原文\n**不是粗体**");
	assert.equal(txt.useMarkdown, false);
	await assert.rejects(readDocument(new File(["a"], "a.doc")), /另存为 .docx/);
	await assert.rejects(readDocument(new File(["a"], "a.docx")), /损坏/);
	await assert.rejects(readDocument(new File([" "], "空白.md")), /没有文字/);
});

test("Footers display the chosen destination only and reject invalid schemes", () => {
	assert.equal(resolveLink("home", ""), HOME);
	assert.equal(resolveLink("none", "example.net"), "");
	assert.equal(
		resolveLink("custom", "example.net/notes"),
		"https://example.net/notes",
	);
	for (const invalid of [
		"",
		"javascript:alert(1)",
		"file:///report",
		"https://me:pass@example.net",
		" \n ",
	]) {
		assert.equal(resolveLink("custom", invalid), "");
	}
	const common = {
		site: "",
		author: "我",
		date: "今天",
		note: "附言",
		byline: false,
		custom: "example.net",
	};
	assert.equal(metadata({ ...common, linkMode: "none" }).footer, "附言");
	assert.equal(
		metadata({ ...common, linkMode: "home" }).footer,
		`附言\n${HOME}`,
	);
});

test("Phone images and large PNGs use bounded, contiguous slices without cutting measured lines", () => {
	const phone = dimensions({ ...defaults, mode: "phone" });
	assert.equal(phone.width * phone.scale, 1080);
	assert.equal(formats.phone.height * phone.scale, 2340);
	assert.equal(
		dimensions({ ...defaults, mode: "long" }).scale * defaults.width,
		1200,
	);
	const lines = Array.from({ length: 90 }, (_, i) => ({
		top: i * 30 + 5,
		bottom: i * 30 + 27,
	}));
	const slices = paginate(2700, lines, "phone", 360, 3, false);
	assert.ok(slices.length >= 4);
	let cursor = 0;
	for (const slice of slices) {
		assert.equal(slice.top, cursor);
		assert.ok(slice.height > 0 && slice.height <= 702);
		cursor += slice.height;
		assert.ok(!lines.some((line) => line.top < cursor && cursor < line.bottom));
	}
	assert.equal(cursor, 2700);
	const large = paginate(10000, [], "long", 760, 4, true);
	assert.ok(
		large.every(
			(part) => part.height * 4 <= 4096 && part.height * 760 * 16 <= 7500000,
		),
	);
	assert.equal(
		large.reduce((count, part) => count + part.height, 0),
		10000,
	);
});

test("Unbroken pages skip DOM scans and adjacent table rows split at the shared edge", () => {
	let reads = 0;
	const rows = () => {
		reads++;
		return Array.from({ length: 12 }, (_, i) => ({
			top: i * 105,
			bottom: (i + 1) * 105,
		}));
	};
	assert.equal(paginate(1260, rows, "long", 600, 2, false).length, 1);
	assert.equal(reads, 0);
	assert.deepEqual(paginate(1260, rows, "phone", 360, 3, false), [
		{ top: 0, height: 630 },
		{ top: 630, height: 630 },
	]);
	assert.equal(reads, 1);
});

test("The standalone release loads its own bundle and has its own header scope", () => {
	const html = readFileSync("public/Paperlight/index.html", "utf8");
	assert.match(html, /src="\.\/studio\.js"/);
	assert.match(html, /data-pagefind-ignore="all"/);
	assert.doesNotMatch(html, /\/_astro\/|https?:\/\//);
	const headers = readFileSync("public/_headers", "utf8").split(
		"/Paperlight/*",
	)[1];
	assert.match(headers, /script-src 'self'/);
	assert.match(headers, /connect-src 'self' data: blob:/);
});
