import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { navBarConfig } from "../src/config/navBarConfig";
import {
	buildChangelogActivities,
	parseChangelogSections,
} from "../src/utils/changelog-activity";
import { buildBoardEntries } from "../src/utils/changelog-board";
import {
	flightCurve,
	flightOrigins,
	flightPath,
	labelPosition,
	relatedUpdates,
	sharedTopics,
} from "../src/utils/changelog-graph";

const source = (file: string) =>
	readFileSync(new URL(`../src/content/${file}`, import.meta.url), "utf8");
const chinese = source("posts/personal-website-changelog.md");
const english = source("translations/personal-website-changelog.en.md");
const days = await buildChangelogActivities(
	chinese,
	english,
	"/posts/personal-website-changelog/",
);
const entries = buildBoardEntries(days);
const nodes = entries.map((entry) => ({
	...entry,
	topics: entry.topics.map((topic) => topic.zh),
}));

test("the Activity menu adds a single standalone changelog without moving Moments", () => {
	const feed = navBarConfig.links.find((link) => link.name === "动态");
	assert.ok(navBarConfig.links.some((link) => link.url === "/moments/"));
	const links = feed?.children?.filter((link) => link.url === "/changelog/");
	assert.equal(links?.length, 1);
	assert.equal(links?.[0].nameEn, "Changelog");
	assert.equal(links?.[0].name, "更新日志");
});

test("every public bullet appears in its original order within each day in both languages", () => {
	assert.deepEqual(
		parseChangelogSections(english).map(({ date }) => date),
		parseChangelogSections(chinese).map(({ date }) => date),
	);
	assert.equal(entries.length, chinese.match(/^- /gm)?.length);
	assert.equal(entries.length, english.match(/^- /gm)?.length);
	assert.equal(new Set(entries.map(({ id }) => id)).size, entries.length);
	assert.equal(entries[0].date, days.at(-1)?.date);
	assert.equal(entries.at(-1)?.date, days[0].date);
	for (const day of days) {
		const rows = entries.filter((entry) => entry.date === day.date);
		assert.equal(
			rows.map(({ body }) => `<li>${body.zh}</li>`).join("\n"),
			day.html.slice(5, -6),
		);
		assert.equal(
			rows.map(({ body }) => `<li>${body.en}</li>`).join("\n"),
			day.htmlEn.slice(5, -6),
		);
	}
	const major = entries.filter((entry) => entry.kind === "major");
	assert.equal(
		major.length,
		chinese.match(/<mark class="theme-highlight">重要更新<\/mark>/g)?.length,
	);
	for (const item of major)
		assert.match(
			item.body.en,
			/<mark class="theme-highlight">Major update<\/mark>/,
		);
	const day = entries.find((entry) => entry.id === "2026-12-12-1");
	assert.ok(day);
	assert.match(day.body.zh, /那两只猫/);
	assert.match(day.body.en, /those two cats/);
	assert.match(day.original.zh, /#20261212$/);
	assert.match(day.original.en, /#december-12-2026$/);
});

test("the Moments filters link to both feeds and earlier video support", () => {
	const filters = nodes.find((node) => node.id === "2027-01-01-1");
	const video = nodes.find((node) => node.id === "2026-10-27-1");
	assert.ok(filters && video);
	assert.deepEqual(filters.topics, ["朋友圈"]);
	assert.match(filters.title.en, /Moments/);
	assert.match(filters.original.zh, /#202711$/);
	assert.match(filters.original.en, /#january-1-2027$/);
	for (const html of [filters.body.zh, filters.body.en]) {
		for (const type of ["text", "video"])
			assert.ok(html.includes(`href="/moments/?type=${type}"`));
	}
	assert.ok(relatedUpdates(filters, nodes).includes(video));
});

test("article image sizing, phone pages and the original export share one topic", () => {
	const passage = nodes.find((entry) => entry.id === "2027-01-02-2");
	const templates = nodes.find((entry) => entry.id === "2027-01-02-1");
	const typography = nodes.find((entry) => entry.id === "2026-12-31-1");
	const studio = nodes.find((entry) => entry.id === "2026-12-30-1");
	const sizes = nodes.find((entry) => entry.id === "2026-12-28-1");
	const phone = nodes.find((entry) => entry.id === "2026-12-26-1");
	const original = nodes.find((entry) => entry.id === "2026-10-20-1");
	assert.ok(typography && studio && sizes && phone && original);
	assert.ok(templates);
	assert.ok(passage);
	assert.deepEqual(passage.topics, ["长图分享"]);
	assert.match(passage.title.zh, /段落分享/);
	assert.equal(passage.title.en, "Share a passage");
	assert.deepEqual(passage.original, templates.original);
	for (const html of [passage.body.zh, passage.body.en]) {
		assert.ok(html.includes('href="/posts/on-the-journey-2026/"'));
	}
	assert.deepEqual(templates.topics, ["长图分享", "神器库"]);
	assert.match(templates.title.zh, /把排版存成模板/);
	assert.match(templates.title.en, /template/);
	assert.match(templates.original.zh, /#202712$/);
	assert.match(templates.original.en, /#january-2-2027$/);
	for (const html of [templates.body.zh, templates.body.en]) {
		for (const href of [
			"/Paperlight/",
			"/tools/#personal-tools",
			"/posts/on-the-journey-2026/",
		])
			assert.ok(html.includes(`href="${href}"`));
	}
	assert.deepEqual(typography.topics, ["长图分享", "神器库"]);
	assert.match(typography.original.zh, /#20261231$/);
	assert.match(typography.original.en, /#december-31-2026$/);
	assert.match(typography.title.zh, /一屏能放多少字/);
	assert.match(typography.title.en, /Paperlight/);
	for (const html of [typography.body.zh, typography.body.en]) {
		assert.match(html, /href="\/Paperlight\/"/);
		assert.match(html, /href="\/tools\/#personal-tools"/);
		assert.match(html, /10.*40px/);
	}
	assert.deepEqual(studio.topics, ["长图分享", "神器库"]);
	assert.equal(studio.kind, "feature");
	assert.match(studio.title.zh, /拾页/);
	assert.match(studio.title.en, /Paperlight/);
	assert.match(studio.original.zh, /#20261230$/);
	assert.match(studio.original.en, /#december-30-2026$/);
	for (const html of [studio.body.zh, studio.body.en]) {
		assert.match(html, /href="\/Paperlight\/"/);
		assert.match(html, /href="\/tools\/#personal-tools"/);
	}
	assert.equal(sizes.kind, "polish");
	assert.equal(sizes.title.zh, "长图字号，每次调 1px");
	assert.equal(sizes.title.en, "Article text in 1px steps");
	assert.match(sizes.original.zh, /#20261228$/);
	assert.match(sizes.original.en, /#december-28-2026$/);
	assert.deepEqual(sizes.topics, ["长图分享"]);
	for (const html of [sizes.body.zh, sizes.body.en]) {
		assert.match(html, /href="\/posts\/gpt-year-in-review\/"/);
		assert.match(html, /12px.*22px/);
	}
	assert.equal(phone.kind, "feature");
	assert.equal(phone.title.zh, "文章长图，一屏一张");
	assert.equal(phone.title.en, "One screen at a time");
	assert.match(phone.original.zh, /#20261226$/);
	assert.match(phone.original.en, /#december-26-2026$/);
	assert.deepEqual(sharedTopics(phone, original), ["长图分享"]);
	for (const view of ["graph", "detail"] as const) {
		const related = relatedUpdates(studio, nodes, undefined, view);
		const newer = relatedUpdates(typography, nodes, undefined, view);
		const latest = relatedUpdates(templates, nodes, undefined, view);
		const passages = relatedUpdates(passage, nodes, undefined, view);
		assert.ok(passages.includes(templates) && passages.includes(original));
		assert.equal(passages.includes(phone), view === "graph");
		for (const entry of [typography, studio, sizes, passage])
			assert.ok(latest.includes(entry));
		assert.equal(latest.includes(phone), view === "graph");
		assert.ok(related.includes(templates) && newer.includes(templates));
		assert.ok(
			newer.includes(studio) &&
				newer.includes(passage) &&
				newer.includes(sizes),
		);
		assert.equal(newer.includes(phone), view === "graph");
		assert.ok(related.includes(typography));
		assert.ok(related.includes(sizes) && related.includes(phone));
		if (view === "graph")
			assert.ok(related.some((node) => node.id === "2026-12-13-1"));
		else assert.ok(related.includes(original));
		assert.deepEqual(relatedUpdates(sizes, nodes, undefined, view), [
			studio,
			phone,
			typography,
			passage,
			...(view === "graph" ? [templates] : []),
			original,
		]);
		assert.deepEqual(relatedUpdates(phone, nodes, undefined, view), [
			sizes,
			studio,
			typography,
			passage,
			...(view === "graph" ? [templates] : []),
			original,
		]);
	}
});

test("the interactive changelog links its launch to the first log and back to both originals", () => {
	const launch = nodes.find(
		(entry) =>
			entry.date === "2026-12-12" &&
			entry.body.zh.includes('href="/changelog/"'),
	);
	assert.ok(launch);
	assert.equal(launch.kind, "major");
	assert.match(launch.body.en, /href="\/changelog\/"/);
	assert.equal(
		launch.original.zh,
		"/posts/personal-website-changelog/#20261212",
	);
	assert.equal(
		launch.original.en,
		"/posts/personal-website-changelog/#december-12-2026",
	);
	assert.equal(launch.topics[0], "更新日志");
	assert.equal(relatedUpdates(launch, nodes)[0]?.id, "2026-09-12-1");
	assert.equal(
		relatedUpdates(launch, nodes, () => true, "graph")[0]?.id,
		"2026-09-12-1",
	);
});

test("a nearby fix keeps the launch flight to the day it cites, from either end", () => {
	const first = nodes.find((node) => node.id === "2026-09-12-1");
	const launch = nodes.find((node) => node.id === "2026-12-12-7");
	const fix = nodes.find((node) => node.id === "2026-12-12-8");
	assert.ok(first && launch && fix);
	assert.equal(relatedUpdates(first, nodes, undefined, "graph")[0], launch);
	assert.equal(relatedUpdates(fix, nodes, undefined, "graph")[0], launch);
	assert.ok(relatedUpdates(launch, nodes, undefined, "graph").includes(fix));
	assert.equal(
		relatedUpdates(launch, nodes, (n) => n !== first, "graph")[0],
		fix,
	);
});

test("the paragraph fix links to the essay it formats", () => {
	const fix = nodes.find((node) => node.id === "2026-12-12-9");
	const post = nodes.find((node) => node.id === "2026-12-10-3");
	assert.ok(fix && post);
	assert.ok(relatedUpdates(fix, nodes, undefined, "graph").includes(post));
	assert.ok(relatedUpdates(post, nodes).includes(fix));
});

test("the relationship essay revision connects to its earlier entries in both views", () => {
	const revision = nodes.find((node) => node.id === "2026-12-17-1");
	assert.ok(revision);
	assert.equal(revision.kind, "content");
	assert.match(revision.original.zh, /#20261217$/);
	assert.match(revision.original.en, /#december-17-2026$/);
	for (const view of ["graph", "detail"] as const) {
		const related = relatedUpdates(revision, nodes, undefined, view);
		assert.ok(related.some((node) => node.id === "2026-12-10-3"));
		assert.ok(related.some((node) => node.id === "2026-12-12-9"));
		assert.ok(related.every((node) => node.topics.includes("感情随笔")));
	}
});

test("the expanded shelf connects only to the original book wall in both views", () => {
	const shelf = nodes.find((node) => node.id === "2026-12-20-1");
	const launch = nodes.find((node) => node.id === "2026-10-29-1");
	assert.ok(shelf && launch);
	assert.match(shelf.title.zh, /106/);
	assert.match(shelf.title.en, /106/);
	assert.deepEqual(shelf.topics, ["书架"]);
	assert.match(shelf.original.zh, /#20261220$/);
	assert.match(shelf.original.en, /#december-20-2026$/);
	for (const body of [shelf.body.zh, shelf.body.en]) {
		assert.ok(body.includes('href="/novels/"'));
		assert.ok(body.includes('href="/novels/?latest=1"'));
	}
	for (const view of ["graph", "detail"] as const) {
		assert.deepEqual(relatedUpdates(shelf, nodes, undefined, view), [launch]);
	}
});

test("Zhixiao links to the previous Toolkit release in the graph and mobile details", () => {
	const atlas = nodes.find((node) => node.id === "2026-12-13-1");
	const driving = nodes.find((node) => node.id === "2026-12-10-2");
	assert.ok(atlas && driving);
	assert.match(atlas.title.zh, /知校/);
	assert.match(atlas.title.en, /Zhixiao/);
	for (const body of [atlas.body.zh, atlas.body.en]) {
		assert.match(body, /href="\/UniversityChoice\/"/);
		assert.match(body, /href="\/tools\/"/);
	}
	assert.ok(relatedUpdates(atlas, nodes, undefined, "graph").includes(driving));
	assert.ok(relatedUpdates(atlas, nodes).includes(driving));
});

test("connections share a topic, have no loops or duplicates, and reach earlier milestones", () => {
	const links = new Map<string, string[]>();
	for (const entry of nodes) {
		const related = relatedUpdates(entry, nodes);
		links.set(
			entry.id,
			related.map(({ id }) => id),
		);
		assert.ok(related.length <= 5);
		assert.equal(new Set(related).size, related.length);
		for (const other of related) {
			assert.notEqual(entry, other);
			assert.ok(entry.topics.some((topic) => other.topics.includes(topic)));
		}
	}
	assert.ok(links.get("2026-12-12-1")?.includes("2026-12-01-1"));
	assert.ok(links.get("2026-11-20-1")?.includes("2026-10-29-3"));
	const byId = new Map(entries.map((entry) => [entry.id, entry]));
	assert.ok(byId.get("2026-11-28-1")?.note?.en);
	assert.ok(byId.get("2026-12-01-5")?.note?.zh);
});

test("filtering to major Fairytale updates connects both October entries even with five closer matches", () => {
	const source = nodes.find((node) => node.id === "2026-11-20-1");
	assert.ok(source);
	const related = relatedUpdates(
		source,
		nodes,
		(node) =>
			node.kind === "major" &&
			node.date <= source.date &&
			node.topics.includes("童话"),
	);
	assert.deepEqual(
		related.map(({ id }) => id),
		["2026-10-29-3", "2026-10-29-5"],
	);
});

test("future headings are independent of historical titles, nested notes stay together, and unpaired bullets fail clearly", async () => {
	const [day] = await buildChangelogActivities(
		"## 2027.1.1\n- 优化了风向标\n  - [站内](/)\n- 新增[链接](javascript:evil)",
		"## January 1, 2027\n- Improved the windsock\n  - [Home](/)\n- Added a link",
		"/log/",
	);
	const rows = buildBoardEntries([day]);
	assert.equal(rows.length, 2);
	assert.match(rows[0].title.zh, /^优化了风向标/);
	assert.match(rows[0].body.en, /href="\/"/);
	assert.doesNotMatch(rows[1].body.zh, /javascript:/);
	assert.throws(
		() => buildBoardEntries([{ ...day, htmlEn: "<ul><li>Single</li></ul>" }]),
		/2027-01-01/,
	);
});

test("wire labels use only topics shared by both releases, including secondary topics", () => {
	const message = nodes.find((n) => n.id === "2026-12-12-3");
	const story = nodes.find((n) => n.id === "2026-12-01-1");
	const timer = nodes.find((n) => n.id === "2026-12-01-2");
	assert.ok(message && story && timer);
	assert.deepEqual(sharedTopics(message, story), [
		"恋爱纪实",
		"留言信箱",
		"评论与留言",
	]);
	assert.deepEqual(sharedTopics(timer, story), ["恋爱纪实", "恋爱计时"]);
	assert.deepEqual(sharedTopics(message, timer), ["恋爱纪实"]);
	assert.equal(relatedUpdates(story, nodes, () => true, "graph").length, 6);
	const cover = nodes.find((n) => n.id === "2026-12-12-1");
	const driving = nodes.find((n) => n.id === "2026-12-12-4");
	const post = nodes.find((n) => n.id === "2026-12-11-2");
	assert.ok(cover && driving && post);
	assert.deepEqual(sharedTopics(cover, driving), ["日夜场景"]);
	assert.ok(
		relatedUpdates(cover, nodes, () => true, "graph").includes(driving),
	);
	assert.deepEqual(post.topics, ["文章发布"]);
});

test("parallel flights fan out and do not stack arrowheads on top of one another", () => {
	const ports = flightOrigins(
		{ x: 150, y: 150 },
		Array.from({ length: 6 }, (_, i) => ({ x: 150, y: 350 + i * 200 })),
	);
	for (const [i, { origin, side }] of ports.entries()) {
		assert.equal(side, i % 2 ? -1 : 1);
		for (const { origin: other } of ports.slice(i + 1))
			assert.ok(Math.hypot(origin.x - other.x, origin.y - other.y) > 11);
	}
});

test("flights travel from older to newer regardless of hover direction and follow a quadratic as they grow", () => {
	const older = { x: 0, y: 0 };
	const newer = { x: 200, y: 0 };
	const outbound = flightCurve(older, newer, false);
	const inbound = flightCurve(newer, older, true);
	assert.deepEqual(outbound.from, inbound.from);
	assert.deepEqual(outbound.to, inbound.to);
	assert.equal(flightPath(outbound, 0.5), "M0,0 Q50,12 100,12");
	assert.equal(flightPath(outbound, 1), "M0,0 Q100,24 200,0");
	assert.equal(flightPath(inbound, 1), "M0,0 Q100,-24 200,0");
	assert.equal(outbound.duration, 350);
	const long = flightCurve(older, { x: 0, y: 1050 }, false);
	assert.equal(long.duration, 750);
	assert.equal(long.control.x, -56);
});

test("labels sit on the arc, avoid collisions and remain inside narrow boards", () => {
	const curve = flightCurve({ x: 60, y: 80 }, { x: 460, y: 80 }, false);
	const size = { width: 62, height: 24 };
	const first = labelPosition(curve, size, 520, []);
	assert.equal(first.x, 260);
	assert.equal(first.y, 104);
	const next = labelPosition(curve, size, 520, [first]);
	assert.ok(Math.abs(first.x - next.x) >= size.width);
	assert.ok(next.y < first.y && next.y > 80);
	const vertical = flightCurve({ x: 75, y: 50 }, { x: 75, y: 700 }, false);
	assert.ok(labelPosition(vertical, { ...size, width: 174 }, 320, []).x >= 87);
});

test("a long connection keeps its topic on the visible length in either direction", () => {
	const viewport = { top: 900, bottom: 1500 };
	for (const newer of [true, false]) {
		const curve = flightCurve({ x: 100, y: 1000 }, { x: 500, y: 7200 }, newer);
		const label = labelPosition(
			curve,
			{ width: 70, height: 26 },
			600,
			[],
			viewport,
		);
		assert.ok(label.y > 1100 && label.y < 1450);
	}
});

test("two flights leaving the bottom of the viewport do not pile labels on the same visible sliver", () => {
	const viewport = { top: 90, bottom: 700 };
	const a = flightCurve({ x: 120, y: 652 }, { x: 125, y: 805 }, true);
	const b = flightCurve({ x: 135, y: 652 }, { x: 125, y: 1190 }, true, -1);
	const heading = { x: 125, y: 654, width: 150, height: 50 };
	const first = labelPosition(
		a,
		{ width: 102, height: 26 },
		520,
		[heading],
		viewport,
	);
	const next = labelPosition(
		b,
		{ width: 68, height: 26 },
		520,
		[heading, { ...first, label: true }],
		viewport,
	);
	assert.ok(
		Math.abs(first.y - next.y) >= 30 || Math.abs(first.x - next.x) >= 90,
	);
});
