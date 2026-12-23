import { openLightbox } from "./lightbox.js";
import { photoAccept, photoHint } from "./photo-format.js";
import { photoData } from "./photo-upload.js";
import { confirmStory } from "./story-dialog.js";
import { createStoryEditor, markdownEngine } from "./story-editor.js";

const sectionNames = {
	memories: "点点滴滴",
	anniversaries: "纪念日",
	messages: "留言信箱",
	"manage-content": "内容管理",
};
const visibilityNames = {
	public: "公开",
	draft: "草稿",
	private: "私密",
	locked: "已上锁",
};
const categoryNames = [
	"恋爱",
	"生日",
	"里程碑",
	"初遇",
	"旅行",
	"节日",
	"约定",
	"家庭",
	"结婚",
	"其他",
];
const dayMs = 86400000;
const imagePath = (kind, id, photo) =>
	"/api/story/" + kind + "/" + id + "/photos/" + photo;
const dateInShanghai = () =>
	new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);

function el(tag, text, cls) {
	const node = document.createElement(tag);
	if (text != null) node.textContent = text;
	if (cls) node.className = cls;
	return node;
}

function field(form, label, name, type = "text", value = "", list = null) {
	const wrapper = el("label", null, "sc-field");
	const labelText = el("span", label);
	labelText.id = "sc-label-" + crypto.randomUUID();
	wrapper.append(labelText);
	let control;
	if (list) {
		control = el("select");
		for (const [key, title] of list) control.add(new Option(title, key));
	} else if (type === "textarea") {
		control = el("textarea");
		control.rows = 5;
	} else {
		control = el("input");
		control.type = type;
	}
	control.name = name;
	control.setAttribute("aria-labelledby", labelText.id);
	if (type === "checkbox") control.checked = !!value;
	else control.value = value ?? "";
	wrapper.append(control);
	form.append(wrapper);
	return control;
}

function feedback(target, text, error = false) {
	target.classList.remove("sc-delivered");
	target.textContent = text;
	target.classList.toggle("sc-error", error);
}

function button(title, action, cls) {
	const node = el("button", title, cls);
	node.type = "button";
	node.addEventListener("click", async () => {
		if (node.disabled) return;
		node.disabled = true;
		try {
			await action();
		} catch (error) {
			const area = node.closest(".sc-view");
			const status = area?.querySelector(".sc-status");
			if (status) feedback(status, error.message, true);
		} finally {
			node.disabled = false;
		}
	});
	return node;
}

function formAction(form, title, status, action) {
	const submit = el("button", title);
	submit.type = "submit";
	form.append(submit);
	form.addEventListener("submit", async (event) => {
		event.preventDefault();
		if (submit.disabled) return;
		submit.disabled = true;
		try {
			await action();
		} catch (error) {
			feedback(status, error.message, true);
		} finally {
			submit.disabled = false;
		}
	});
}

function pager(target, result, load) {
	if (result.page === 1 && !result.more) return;
	const nav = el("nav", null, "sc-actions");
	nav.ariaLabel = "分页";
	if (result.page > 1)
		nav.append(button("上一页", () => load(result.page - 1)));
	nav.append(el("span", "第 " + result.page + " 页"));
	if (result.more) nav.append(button("下一页", () => load(result.page + 1)));
	target.append(nav);
}

const lunarFormatter = new Intl.DateTimeFormat("en-u-ca-chinese", {
	year: "numeric",
	month: "numeric",
	day: "numeric",
	timeZone: "UTC",
});
function lunarParts(ms) {
	const parts = Object.fromEntries(
		lunarFormatter.formatToParts(ms).map((part) => [part.type, part.value]),
	);
	return {
		year: +parts.relatedYear,
		month: Number.parseInt(parts.month, 10),
		leap: parts.month.includes("bis"),
		day: +parts.day,
	};
}
const lunarYears = new Map();
function lunarYear(year) {
	if (lunarYears.has(year)) return lunarYears.get(year);
	const months = new Map();
	for (
		let date = Date.UTC(year, 0, 15);
		date <= Date.UTC(year + 1, 1, 28);
		date += dayMs
	) {
		const parts = lunarParts(date);
		if (parts.year !== year) continue;
		const key = parts.month + (parts.leap ? "L" : "");
		const month = months.get(key) || {
			start: date - (parts.day - 1) * dayMs,
			days: 0,
		};
		month.days = Math.max(month.days, parts.day);
		months.set(key, month);
	}
	lunarYears.set(year, months);
	return months;
}

export function anniversaryTiming(item, today = dateInShanghai()) {
	const now = Date.parse(today + "T00:00:00Z");
	const original = Date.parse(item.day + "T00:00:00Z");
	let next = original;
	if (item.yearly && original < now) {
		if (item.calendar === "lunar") {
			const source = lunarParts(original);
			const year = lunarParts(now).year;
			for (const candidate of [year, year + 1]) {
				const months = lunarYear(candidate);
				const month =
					(source.leap && months.get(source.month + "L")) ||
					months.get(String(source.month));
				next = month.start + (Math.min(source.day, month.days) - 1) * dayMs;
				if (next >= now) break;
			}
		} else {
			const source = new Date(original);
			const year = new Date(now).getUTCFullYear();
			for (const candidate of [year, year + 1]) {
				const month = source.getUTCMonth();
				const last = new Date(Date.UTC(candidate, month + 1, 0)).getUTCDate();
				next = Date.UTC(candidate, month, Math.min(source.getUTCDate(), last));
				if (next >= now) break;
			}
		}
	}
	const days = (next - now) / dayMs;
	return days === 0
		? "就是今天"
		: days < 0
			? "已过去 " + -days + " 天"
			: "还有 " + days + " 天 · " + new Date(next).toISOString().slice(0, 10);
}

// Keep prose and formatting entirely in DOM text nodes, including user-supplied Markdown.
function prose(body) {
	const region = el("div", null, "sc-prose");
	for (const block of body.split(/\n\s*\n/)) {
		const heading = /^(#{1,4})\s+(.+)$/.exec(block);
		const quote =
			/^>\s?/m.test(block) &&
			block.split("\n").every((line) => line.startsWith(">"));
		const node = el(heading ? "h4" : quote ? "blockquote" : "p");
		const content = heading
			? heading[2]
			: quote
				? block.replace(/^>\s?/gm, "")
				: block;
		for (const part of content.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g)) {
			if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
				node.append(el("strong", part.slice(2, -2)));
			else if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
				node.append(el("code", part.slice(1, -1)));
			else node.append(document.createTextNode(part));
		}
		region.append(node);
	}
	return region;
}

function picture(url, name) {
	const image = el("img");
	image.src = url;
	image.alt = name;
	image.loading = "lazy";
	image.decoding = "async";
	return image;
}

export async function renderContent(
	panel,
	section,
	{ api, admin, memoryId, returnPage },
) {
	if (!sectionNames[section]) return;
	const root = el("section", null, "sc-view");
	root.setAttribute("aria-label", sectionNames[section]);
	const status = el("p", "", "sc-status");
	status.setAttribute("role", "status");
	const view = el("div", null, "sc-content");
	root.append(status, view);
	panel.replaceChildren(root);
	const managing = section === "manage-content";
	let listKind = managing ? "memories" : section;
	let listPage = 1;
	function link(text, href) {
		const anchor = el("a", text);
		anchor.href = href;
		return anchor;
	}
	const memoryListLink = () => link("返回回忆列表", "#memories");

	function show(...children) {
		status.textContent = "";
		view.replaceChildren(...children);
	}
	function tools() {
		const nav = el("div", null, "sc-actions sc-tabs");
		nav.setAttribute("role", "group");
		nav.ariaLabel = "内容分类";
		for (const [key, name] of [
			["memories", "回忆"],
			["anniversaries", "纪念日"],
			["moderation", "留言审核"],
		]) {
			const tab = el("button", name);
			tab.type = "button";
			tab.addEventListener("click", async () => {
				if (key === listKind) return;
				listKind = key;
				for (const other of nav.querySelectorAll("button"))
					other.setAttribute("aria-pressed", String(other === tab));
				await list(1);
			});
			tab.setAttribute("aria-pressed", String(listKind === key));
			nav.append(tab);
		}
		return nav;
	}

	async function list(num = listPage) {
		const kind = listKind;
		listPage = num;
		const nav = managing && (view.querySelector(".sc-tabs") || tools());
		const region = el("div", null, "sc-collection");
		region.dataset.kind = kind;
		if (nav && nav.parentElement === view) {
			// Keep focus and the travelling lens on the same tab bar while changing lists.
			nav.nextElementSibling.replaceWith(region);
			status.textContent = "";
		} else show(...(nav ? [nav] : []), region);
		region.append(el("p", "正在读取…", "sc-meta"));
		let result;
		try {
			result = await api("/" + kind + "?page=" + num);
		} catch (error) {
			if (region.parentElement !== view) return;
			region.replaceChildren(button("重试", () => list(num)));
			feedback(status, error.message, true);
			return;
		}
		if (region.parentElement !== view) return;
		region.replaceChildren();
		if (section === "memories" && location.hash === "#memories")
			history.replaceState({ ...history.state, storyMemoryPage: num }, "");
		if (kind === "moderation") {
			for (const item of result.items) region.append(moderationCard(item));
			if (!result.items.length)
				region.append(el("p", "还没有需要管理的留言。", "sc-empty"));
		} else {
			const isMemory = kind === "memories";
			if (managing)
				region.append(
					button(isMemory ? "写一条回忆" : "添加纪念日", () => editor(kind)),
				);
			const cards = el("div", null, isMemory ? "sc-grid" : "sc-timeline");
			cards.dataset.listPage = result.page;
			for (const item of result.items) {
				const card = el("article", null, "sc-card");
				if (item.cover && !item.locked)
					card.append(picture(imagePath(kind, item.id, item.cover), ""));
				if (item.day) {
					const date = el("time", item.day, "sc-meta");
					date.dateTime = item.day;
					card.append(date);
				}
				card.append(el("h3", item.title));
				if (item.locked) {
					card.classList.add("sc-locked");
					card.append(el("p", "这条回忆需要访问密码。"));
				} else {
					const meta = isMemory
						? [item.mood, item.location]
						: [item.category, item.calendar === "lunar" ? "农历" : "公历"];
					if (!isMemory)
						card.append(el("p", anniversaryTiming(item), "sc-countdown"));
					if (item.visibility !== "public")
						meta.push(visibilityNames[item.visibility]);
					if (meta.some(Boolean))
						card.append(el("p", meta.filter(Boolean).join(" · "), "sc-meta"));
					if (item.summary) card.append(el("p", item.summary));
				}
				const actions = el("div", null, "sc-actions");
				const name = item.locked ? "解锁回忆" : "查看详情";
				actions.append(
					isMemory && !managing
						? link(name, "#memories/" + item.id)
						: button(name, () => open(kind, item.id)),
				);
				if (managing)
					actions.append(
						button("编辑", async () =>
							editor(kind, await api("/" + kind + "/" + item.id)),
						),
					);
				card.append(actions);
				cards.append(card);
			}
			if (result.items.length) region.append(cards);
			if (!result.items.length)
				region.append(
					el(
						"p",
						isMemory ? "还没有可展示的回忆。" : "还没有可展示的纪念日。",
						"sc-empty",
					),
				);
		}
		pager(region, result, list);
	}

	async function open(kind, id) {
		const route = "/" + kind + "/" + id;
		const item = await api(route);
		const article = el("article", null, "sc-detail");
		const actions = el("nav", null, "sc-actions");
		actions.ariaLabel = "记录导航";
		actions.append(
			kind === "memories" && !managing
				? memoryListLink()
				: button("返回列表", () => list()),
		);
		if (kind === "memories")
			actions.append(link("回忆永久链接", "/our-story/#memories/" + id));
		show(actions, article);
		if (!memoryId) actions.scrollIntoView?.({ block: "start" });
		article.append(el("h3", item.title));
		if (item.locked) {
			const form = el("form");
			const password = field(form, "访问密码", "password", "password");
			password.required = true;
			password.maxLength = 128;
			formAction(form, "解锁", status, async () => {
				await api(route + "/unlock", {
					method: "POST",
					body: { password: password.value },
				});
				await open(kind, id);
			});
			article.append(form);
			return;
		}
		const meta = [item.day, item.mood, item.location, item.category];
		if (kind === "anniversaries")
			meta.push(
				item.calendar === "lunar" ? "农历" : "公历",
				anniversaryTiming(item),
			);
		if (item.visibility !== "public")
			meta.push(visibilityNames[item.visibility]);
		article.append(el("p", meta.filter(Boolean).join(" · "), "sc-meta"));
		if (item.summary) article.append(el("p", item.summary));
		const photos = item.photos.map((p) => ({
			id: p.id,
			src: imagePath(kind, id, p.id),
			caption: p.caption,
			alt: p.caption || item.title + "的照片",
		}));
		function photoButton(image, index) {
			const control = el("button", null, "sc-photo-open");
			control.type = "button";
			control.ariaLabel = "查看大图 · " + (image.alt || photos[index].alt);
			control.append(image);
			control.addEventListener("click", (event) =>
				openLightbox(article, photos, index, control, event.detail > 0),
			);
			return control;
		}
		if (item.bodyFormat === "markdown") {
			try {
				const engine = await markdownEngine();
				const body = engine.renderMarkdown(item.body, {
					photos: item.photos,
					photoPath: (photoId) => imagePath(kind, id, photoId),
				}).root;
				for (const image of body.querySelectorAll("img[data-photo-id]")) {
					if (image.closest("a")) continue;
					const parent = image.parentNode;
					const after = image.nextSibling;
					const index = photos.findIndex(
						(photo) => photo.id === Number(image.dataset.photoId),
					);
					parent.insertBefore(photoButton(image, index), after);
				}
				article.append(body);
			} catch {
				article.append(el("div", item.body, "sc-prose"));
				feedback(status, "Markdown 排版未载入，当前显示原文。", true);
			}
		} else article.append(prose(item.body));
		const gallery = el("div", null, "sc-gallery");
		for (const [index, p] of photos.entries()) {
			const figure = el("figure");
			figure.append(photoButton(picture(p.src, p.alt), index));
			if (p.caption) figure.append(el("figcaption", p.caption));
			gallery.append(figure);
		}
		article.append(gallery);
		if (managing) article.append(button("编辑记录", () => editor(kind, item)));
		if (kind === "memories") {
			const comments = el("section");
			article.append(el("h3", "评论"), comments);
			await discussion(comments, route + "/comments", !!item.commentsOpen);
		}
	}

	function editor(kind, item = {}) {
		const isMemory = kind === "memories";
		const route = "/" + kind + (item.id ? "/" + item.id : "");
		const form = el("form", null, "sc-editor");
		show(
			button("返回列表", () => list()),
			el("h3", item.id ? "编辑记录" : isMemory ? "写一条回忆" : "添加纪念日"),
			form,
		);
		const title = field(form, "标题", "title", "text", item.title);
		title.required = true;
		title.maxLength = 100;
		const day = field(
			form,
			"发生日期（公历）",
			"day",
			"date",
			item.day || dateInShanghai(),
		);
		day.required = true;
		day.min = "1901-01-01";
		day.max = "2100-12-31";
		if (isMemory) {
			field(form, "心情", "mood", "text", item.mood).maxLength = 32;
			field(form, "地点", "location", "text", item.location).maxLength = 100;
		} else {
			field(
				form,
				"分类",
				"category",
				"",
				item.category || "恋爱",
				categoryNames.map((name) => [name, name]),
			);
			field(form, "纪念历法", "calendar", "", item.calendar || "solar", [
				["solar", "公历"],
				["lunar", "农历"],
			]);
			field(form, "每年重复", "yearly", "checkbox", item.yearly ?? true);
		}
		field(form, "摘要", "summary", "text", item.summary).maxLength = 200;
		const composer = createStoryEditor(
			form,
			item,
			{
				get photos() {
					return item.photos || [];
				},
				photoPath: (photoId) => imagePath(kind, item.id, photoId),
			},
			(message) => feedback(status, message, true),
			prose,
		);
		const vis = field(
			form,
			"可见范围",
			"visibility",
			"",
			item.visibility || (isMemory ? "draft" : "private"),
			(isMemory ? ["public", "draft", "locked"] : ["public", "private"]).map(
				(key) => [key, visibilityNames[key]],
			),
		);
		if (isMemory) {
			const pass = field(
				form,
				item.visibility === "locked"
					? "新访问密码（留空保留原密码）"
					: "访问密码（至少 4 个字符）",
				"password",
				"password",
			);
			pass.minLength = 4;
			pass.maxLength = 128;
			pass.autocomplete = "new-password";
			function sync() {
				pass.disabled = vis.value !== "locked";
				pass.closest("label").hidden = pass.disabled;
				pass.required = !pass.disabled && item.visibility !== "locked";
			}
			sync();
			vis.addEventListener("change", sync);
			field(
				form,
				"允许评论",
				"commentsOpen",
				"checkbox",
				item.commentsOpen ?? true,
			);
		}
		formAction(form, item.id ? "保存修改" : "创建记录", status, async () => {
			composer.sync();
			const body = Object.fromEntries(new FormData(form));
			body.revision = item.revision;
			body.yearly = form.elements.yearly?.checked ?? false;
			body.commentsOpen = form.elements.commentsOpen?.checked ?? false;
			const saved = await api(route, {
				method: item.id ? "PUT" : "POST",
				body,
			});
			editor(kind, await api("/" + kind + "/" + saved.id));
			feedback(status, "记录已保存。");
		});
		if (!item.id) {
			form.append(el("p", "保存记录后可以添加照片。", "sc-meta"));
			return;
		}
		const attachments = el("section");
		view.append(attachments);
		drawPhotos(attachments, route, item, composer);
		view.append(
			button(
				"删除记录",
				async () => {
					if (
						!(await confirmStory(
							"删除《" + item.title + "》以及它的全部照片和评论？",
						))
					)
						return;
					await api(route, { method: "DELETE" });
					await list(1);
					feedback(status, "记录已删除。");
				},
				"sc-danger",
			),
		);
	}

	function drawPhotos(area, route, item, composer) {
		area.replaceChildren(el("h3", "照片（" + item.photos.length + "/9）"));
		const grid = el("div", null, "sc-gallery");
		area.append(grid);
		for (const p of item.photos) {
			const figure = el("figure");
			const url = "/api/story" + route + "/photos/" + p.id;
			figure.append(
				picture(url, p.caption || item.title),
				el("figcaption", p.caption),
				button("插入正文", () => composer.insertPhoto(p.id, p.caption)),
				button("移除照片", async () => {
					if (!(await confirmStory("移除这张照片？"))) return;
					await api(route + "/photos/" + p.id, { method: "DELETE" });
					item.photos = item.photos.filter((photo) => photo.id !== p.id);
					drawPhotos(area, route, item, composer);
					feedback(status, "照片已移除。");
				}),
			);
			grid.append(figure);
		}
		if (item.photos.length >= 9) return;
		const form = el("form");
		const file = field(form, "选择照片", "photo", "file");
		file.required = true;
		file.accept = photoAccept;
		form.append(el("small", photoHint, "sc-meta"));
		const caption = field(form, "照片说明", "caption");
		caption.maxLength = 100;
		const insert = field(form, "上传后插入正文", "insert", "checkbox");
		formAction(form, "上传照片", status, async () => {
			feedback(status, "正在处理照片…");
			const base64 = await photoData(file.files[0]);
			const photo = await api(route + "/photos", {
				method: "POST",
				body: { base64, caption: caption.value },
			});
			item.photos.push({ id: photo.id, caption: caption.value });
			drawPhotos(area, route, item, composer);
			if (insert.checked) await composer.insertPhoto(photo.id, caption.value);
			feedback(status, "照片已上传。");
		});
		area.append(form);
	}

	async function discussion(area, route, allow) {
		const result = await api(route + "?page=1");
		area.replaceChildren();
		const composer = el("div", null, "sc-compose-note");
		const receipt = el("p", "", "sc-receipt");
		receipt.setAttribute("role", "status");
		const notes = el("div", null, "sc-notes");
		area.classList.add("sc-discussion");
		if (allow) area.append(composer);
		else area.append(el("p", "评论已关闭。", "sc-meta"));
		area.append(notes);
		// Drafts live only for the lifetime of this discussion, never in browser storage.
		const drafts = new Map();
		let rememberDraft;
		let author = "";
		let sending = false;
		let notesRequest = 0;
		function compose(parent, focus = false) {
			if (sending) return;
			rememberDraft?.();
			const target = parent?.id ?? null;
			const draft = drafts.get(target);
			const form = el("form");
			feedback(receipt, "");
			composer.replaceChildren(form, receipt);
			const mailbox = section === "messages";
			if (mailbox && !parent) form.append(el("h3", "写给我们"));
			if (parent) {
				const reply = el("div", null, "sc-reply-context");
				reply.append(
					el("strong", "回复 " + parent.name),
					button("取消回复", () => compose(null, true)),
					el("blockquote", parent.body),
				);
				form.append(reply);
			}
			const name = admin ? null : field(form, "怎么称呼你", "name");
			if (name) {
				name.required = true;
				name.maxLength = 40;
				name.value = author;
				name.addEventListener("input", () => {
					author = name.value;
				});
			}
			const body = field(
				form,
				parent ? "回复内容" : "写下留言",
				"body",
				"textarea",
			);
			body.required = true;
			body.maxLength = 2000;
			body.value = draft?.text || "";
			rememberDraft = () => {
				if (!body.value) return drafts.delete(target);
				drafts.set(target, {
					text: body.value,
					start: body.selectionStart,
					end: body.selectionEnd,
					direction: body.selectionDirection,
					scroll: body.scrollTop,
				});
			};
			const remaining = el("small", "", "sc-remaining");
			remaining.setAttribute("aria-hidden", "true");
			body.closest("label").firstElementChild.append(remaining);
			const updateLength = () => {
				const left = body.maxLength - body.value.length;
				remaining.textContent = left <= 160 ? "还可写 " + left + " 字" : "";
			};
			updateLength();
			body.addEventListener("input", () => {
				if (receipt.textContent) feedback(receipt, "");
				updateLength();
			});
			body.placeholder = parent
				? "回复 " + parent.name
				: mailbox
					? "想对我们说的话…"
					: "写下你的评论…";
			if (!admin) form.append(el("p", "留言审核后公开。", "sc-meta"));
			formAction(form, parent ? "提交回复" : "提交留言", receipt, async () => {
				feedback(receipt, "");
				sending = true;
				form.setAttribute("aria-busy", "true");
				body.readOnly = true;
				if (name) name.readOnly = true;
				let saved;
				try {
					saved = await api(route, {
						method: "POST",
						body: { name: name?.value, body: body.value, parentId: target },
					});
				} finally {
					sending = false;
					form.removeAttribute("aria-busy");
					body.readOnly = false;
					if (name) name.readOnly = false;
				}
				drafts.delete(target);
				rememberDraft = undefined;
				compose(null);
				feedback(
					receipt,
					saved.approved ? "留言已发布。" : "已收到，留言正在等待审核。",
				);
				receipt.classList.add("sc-delivered");
				receipt.scrollIntoView?.({ block: "nearest" });
				if (saved.approved) {
					try {
						await loadNotes(1);
					} catch {
						feedback(receipt, "留言已发布。列表暂时无法刷新，请稍后查看。");
					}
				}
			});
			// Wait for the glass field wrapper to move the textarea into place.
			if (focus || draft)
				queueMicrotask(() => {
					if (!body.isConnected) return;
					if (focus) {
						body.focus({ preventScroll: true });
						form.scrollIntoView?.({ block: "nearest" });
					}
					if (draft) {
						body.setSelectionRange(draft.start, draft.end, draft.direction);
						body.scrollTop = draft.scroll;
					}
				});
		}
		async function loadNotes(num) {
			const request = ++notesRequest;
			const page = await api(route + "?page=" + num);
			if (request === notesRequest) drawNotes(page);
		}
		function drawNotes(page) {
			notes.replaceChildren();
			for (const item of page.items) {
				const card = noteCard(item);
				if (allow && !item.parentId)
					card.append(button("回复", () => compose(item, true)));
				notes.append(card);
			}
			if (!page.items.length)
				notes.append(
					el(
						"p",
						section === "messages" ? "还没有公开留言。" : "还没有公开评论。",
						"sc-empty",
					),
				);
			pager(notes, page, loadNotes);
		}
		if (allow) compose(null);
		drawNotes(result);
	}

	function noteCard(item) {
		const card = el("article", null, "sc-note");
		if (item.replyTo) card.classList.add("sc-reply");
		card.append(
			el(
				"h4",
				item.name +
					(item.owner ? " · 管理员" : "") +
					(item.replyTo ? " 回复 " + item.replyTo : ""),
			),
			el(
				"time",
				new Date(item.created).toLocaleString("zh-CN", {
					timeZone: "Asia/Shanghai",
					hour12: false,
				}),
				"sc-meta",
			),
			el("p", item.body, "sc-prose"),
		);
		return card;
	}
	function moderationCard(item) {
		const card = noteCard(item);
		card.prepend(
			el(
				"p",
				(item.approved ? "已公开" : "待审核") +
					" · " +
					(item.recordTitle || "留言板"),
				"sc-meta",
			),
		);
		const route = "/moderation/" + item.id;
		const actions = el("div", null, "sc-actions");
		if (item.approved && !item.parentId)
			actions.append(
				button("回复", () => {
					const form = el("form");
					const body = field(form, "回复 " + item.name, "body", "textarea");
					body.required = true;
					body.maxLength = 2000;
					formAction(form, "发布回复", status, async () => {
						const endpoint = item.recordId
							? "/memories/" + item.recordId + "/comments"
							: "/messages";
						await api(endpoint, {
							method: "POST",
							body: { parentId: item.id, body: body.value },
						});
						await list(1);
						feedback(status, "回复已发布。");
					});
					actions.replaceChildren(
						form,
						button("取消", () => list()),
					);
					body.focus();
				}),
			);
		actions.append(
			button(item.approved ? "隐藏" : "通过审核", async () => {
				await api(route, {
					method: "PATCH",
					body: { approved: !item.approved },
				});
				await list();
			}),
			button("编辑文字", () => {
				const form = el("form");
				const body = field(form, "留言内容", "body", "textarea", item.body);
				body.required = true;
				body.maxLength = 2000;
				formAction(form, "保存", status, async () => {
					await api(route, {
						method: "PATCH",
						body: { approved: !!item.approved, body: body.value },
					});
					await list();
				});
				actions.replaceChildren(
					form,
					button("取消", () => list()),
				);
				body.focus();
			}),
			button(
				"删除",
				async () => {
					if (!(await confirmStory("删除这条留言及其回复？"))) return;
					await api(route, { method: "DELETE" });
					await list(1);
				},
				"sc-danger",
			),
		);
		card.append(actions);
		return card;
	}

	try {
		if (managing && !admin) show(el("p", "请先登录管理账号。"));
		else if (section === "messages") await discussion(view, "/messages", true);
		else if (section === "memories" && memoryId) {
			show(memoryListLink());
			await open("memories", memoryId);
		} else if (section === "memories")
			await list(returnPage || history.state?.storyMemoryPage || 1);
		else await list(1);
	} catch (error) {
		feedback(status, error.message, true);
	}
}
