import assert from "node:assert/strict";
import test from "node:test";
import { Window } from "happy-dom";
import { momentKind, mountMomentsFeed } from "../src/utils/moments-feed";

test("only a video attachment takes precedence over text and photos", () => {
	const post = { id: "post", date: "2026-12-30", content: "Test" };
	const photo = { src: "/photos/one.webp", alt: "View" };
	const video = {
		type: "bilibili",
		url: "https://www.bilibili.com/video/BV1sQ1fzrEnt/",
		title: "Video",
		poster: photo,
	} as const;
	assert.equal(momentKind(post), "text");
	assert.equal(momentKind({ ...post, images: [photo] }), "text");
	assert.equal(momentKind({ ...post, images: [photo, photo] }), "text");
	assert.equal(
		momentKind({
			...post,
			inlineEmoji: photo,
			media: { type: "link", url: video.url },
		}),
		"text",
	);
	assert.equal(momentKind({ ...post, media: video }), "video");
	assert.equal(momentKind({ ...post, media: video, images: [photo] }), "video");
});

function feed(query: string) {
	const view = new Window({
		url: `https://example.test/moments/${query}`,
		settings: { disableIframePageLoading: true },
	});
	const doc = view.document;
	const root = doc.createElement("main");
	doc.body.append(root);
	root.innerHTML = `
		<label hidden><input type="search"></label>
		<div class="moment-filters" hidden>
			${["all", "text", "video"].map((key) => `<button data-type="${key}"><span class="moment-count"></span></button>`).join("")}
		</div>
		<div data-moment-status></div>
		<article id="photo" data-moment-kind="text"><p class="social-copy"><span data-i18n-zh="山上" data-i18n-en="On the hill"></span></p><img alt="hill"></article>
		<article id="movie" data-moment-kind="video">
			<p class="social-copy"><span data-i18n-zh="这集好看" data-i18n-en="A good episode"></span></p>
			<div class="moment-video-heading"><span data-i18n-zh="山中旅行" data-i18n-en="A HILL walk"></span></div>
		</article>
		<div class="moment-empty" hidden><button data-reset></button></div>`;
	const dispose = mountMomentsFeed(root as unknown as HTMLElement);
	const visible = () =>
		Array.from(root.querySelectorAll("article:not([hidden])"), (x) => x.id);
	const counts = () =>
		Array.from(root.querySelectorAll(".moment-count"), (x) => x.textContent);
	const click = (key: string) =>
		root
			.querySelector(`button[data-type=${key}]`)
			?.dispatchEvent(new view.Event("click"));
	const search = (value: string) => {
		const input = root.querySelector("input");
		assert.ok(input);
		input.value = value;
		input.dispatchEvent(new view.Event("compositionend"));
	};
	return { root, view, visible, counts, click, search, dispose };
}

test("filter and search compose across languages and retain counts and unrelated URL state", async (t) => {
	const { root, view, visible, counts, click, search, dispose } = feed(
		"?from=link&type=text",
	);
	t.after(() => view.close());
	assert.deepEqual(counts(), ["2", "1", "1"]);
	assert.deepEqual(visible(), ["photo"]);
	assert.equal(
		root.querySelector("[aria-pressed=true]")?.getAttribute("data-type"),
		"text",
	);
	search("ｈｉｌｌ 这集");
	assert.deepEqual(visible(), []);
	assert.deepEqual(counts(), ["1", "0", "1"]);
	assert.ok(root.querySelector(".moment-empty:not([hidden])"));
	click("video");
	assert.deepEqual(visible(), ["movie"]);
	assert.equal(
		new URL(view.location.href).searchParams.get("q"),
		"ｈｉｌｌ 这集",
	);
	view.document.documentElement.lang = "en";
	view.document.dispatchEvent(new view.Event("firefly:language-change"));
	assert.equal(
		root.querySelector("[data-moment-status]")?.textContent,
		"1 post",
	);
	search("missing");
	root.querySelector("[data-reset]")?.dispatchEvent(new view.Event("click"));
	assert.deepEqual(visible(), ["photo", "movie"]);
	assert.equal(view.location.search, "?from=link");
	dispose?.();
	click("video");
	assert.deepEqual(visible(), ["photo", "movie"]);
});

test("only players hidden by filtering are unloaded", (t) => {
	const { root, view, click, search } = feed("");
	t.after(() => view.close());
	const player = view.document.createElement("moment-video-player");
	player.innerHTML = "<div data-video-frame><iframe></iframe></div>";
	let unloaded = 0;
	Object.assign(player, {
		unload() {
			unloaded++;
			player.querySelector("iframe")?.remove();
		},
	});
	root.querySelector("#movie")?.append(player);
	click("video");
	search("walk");
	assert.equal(unloaded, 0);
	click("text");
	assert.equal(unloaded, 1);
	click("all");
	assert.equal(unloaded, 1);
});

test("an incoming post anchor wins over a conflicting filter, and navigation restores search", async (t) => {
	const { view, visible, click, counts } = feed("?type=text&q=on#movie");
	t.after(() => view.close());
	assert.deepEqual(visible(), ["photo", "movie"]);
	assert.equal(view.location.hash, "#movie");
	assert.equal(view.location.search, "");
	click("text");
	assert.equal(view.location.hash, "");
	view.history.replaceState({}, "", "/moments/?type=video&q=walk");
	view.dispatchEvent(new view.Event("popstate"));
	assert.deepEqual(visible(), ["movie"]);
	assert.deepEqual(counts(), ["1", "0", "1"]);
});
