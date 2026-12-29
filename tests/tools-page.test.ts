import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { githubProjects } from "../src/config/githubProjectsConfig";
import { navBarConfig } from "../src/config/navBarConfig";
import { personalTools, thirdPartyTools } from "../src/config/toolsConfig";

const root = resolve(import.meta.dirname, "..");
const page = readFileSync(resolve(root, "src/pages/tools.astro"), "utf8");

test("all tools, including the personal project, open in a new tab safely", () => {
	assert.match(page, /target="_blank"/);
	assert.match(page, /rel="noopener noreferrer"/);
	assert.doesNotMatch(page, /target=\{external|rel=\{external/);
});

test("Toolkit is listed under the personal navigation menu", () => {
	const menu = navBarConfig.links.find((link) => link.name === "我的");
	const toolLink = menu?.children?.find((link) => link.url === "/tools/");
	assert.equal(toolLink?.name, "神器库");
	assert.equal(toolLink?.nameEn, "Toolkit");
	assert.equal(
		toolLink?.icon,
		"material-symbols:home-repair-service-outline-rounded",
	);
	assert.ok(
		!navBarConfig.links
			.find((link) => link.name === "文章")
			?.children?.some((link) => link.url === "/tools/"),
	);
});

test("personal tools link to their deployed folder paths and retain the featured Genshin card", () => {
	assert.deepEqual(
		personalTools.map((tool) => [tool.name, tool.href]),
		[
			["花迹乘风 · Petalwake", "/Petalwake/"],
			["Rhine Genshin", "/RhineGenshin/"],
			["拾页 · 文档分享图", "/Paperlight/"],
			["知校 · 中国高校图鉴", "/UniversityChoice/"],
			["驾照通 · C2 科目一", "/DriveLicense/"],
			["Rhine Wuwa", "/RhineWuwa/"],
			["Rhine ZZZ", "/RhineZZZ/"],
			["Sticker website", "/Stickerwebsite/"],
			["思想之间 · 哲学倾向测试", "/PhilosophyTest/"],
			["轻件 · 本地媒体工具", "/MediaWorkbench/"],
			["碰撞！", "/PhysicsCollision/"],
			["候潮小馆", "/HouchaoHarbor/"],
		],
	);
	for (const project of personalTools) {
		assert.ok(
			existsSync(resolve(root, "public", project.href.slice(1), "index.html")),
			project.name,
		);
		assert.ok(
			project.image &&
				existsSync(resolve(root, "public", project.image.slice(1))),
			project.name,
		);
		assert.equal(project.category.zh, "本人项目");
	}
	const tool = personalTools[1];
	assert.equal(tool.name, "Rhine Genshin");
	assert.equal(tool.href, "/RhineGenshin/");
	assert.ok(
		existsSync(resolve(root, "public", tool.href.slice(1), "index.html")),
	);
	assert.ok(
		tool.image && existsSync(resolve(root, "public", tool.image.slice(1))),
	);
	const manifest = JSON.parse(
		readFileSync(
			resolve(root, "public/RhineGenshin/manifest.webmanifest"),
			"utf8",
		),
	);
	assert.match(manifest.description, /原神旅途档案/);
	assert.match(tool.description.zh, /原神任务、人物、典籍/);
	assert.equal(tool.spotlight, true);
});

test("third-party tools remain separately attributed and use category labels", () => {
	assert.equal(thirdPartyTools.length, 12);
	assert.equal(new Set(thirdPartyTools.map((tool) => tool.href)).size, 12);
	for (const tool of thirdPartyTools) {
		assert.equal(new URL(tool.href).protocol, "https:");
		assert.equal(tool.spotlight, undefined);
		assert.doesNotMatch(tool.category.zh, /本人|免费|开源|付费/);
		assert.ok(tool.category.en && tool.description.zh && tool.description.en);
		assert.ok(tool.tags.every((tag) => tag.zh && tag.en));
	}
});

test("the modified Petalwake project leads the personal collection with the gold spotlight", () => {
	const game = personalTools[0];
	assert.equal(game.href, "/Petalwake/");
	assert.ok(game.spotlight);
	assert.equal(game.accent, personalTools[1].accent);
	assert.deepEqual(
		game.tags.map(({ zh }) => zh),
		["3D 飞行", "桌面浏览器"],
	);
	assert.equal(game.category.en, "My project");
	assert.ok(
		game.image && existsSync(resolve(root, "public", game.image.slice(1))),
	);
});

test("the tools page has the approved heading, localized content and accessible decoration", () => {
	assert.match(page, /zh="神器库" en="Toolkit"/);
	assert.doesNotMatch(page, /小众神器库|推荐工具|backdrop-filter/);
	assert.match(page, /tool-starfield" aria-hidden="true"/);
	assert.match(page, /prefers-reduced-motion: reduce/);
	assert.match(page, /\.tool-meteor \{ display: none; \}/);
	assert.match(page, /noopener noreferrer/);
	assert.match(page, /\.tool-card:focus-visible/);
	assert.match(page, /background: var\(--card-bg\)/);
});

test("saved projects use unique GitHub repository links", () => {
	const urls = githubProjects.map(({ href }) => href.toLowerCase());
	assert.equal(new Set(urls).size, urls.length);
	for (const project of githubProjects) {
		assert.match(project.href, /^https:\/\/github\.com\/[^/]+\/[^/?#]+$/);
		assert.ok(project.description.zh && project.description.en);
		if (project.image) {
			assert.ok(existsSync(resolve(root, "public", project.image.slice(1))));
		}
	}
});
