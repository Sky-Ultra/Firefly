import { photoAccept, photoHint } from "./photo-format.js";
import { confirmStory } from "./story-dialog.js";

const people = { self: "本人", partner: "对方" };
const opposite = (value) => (value === "self" ? "partner" : "self");
const modes = { confirm: "记录履约后核销", instant: "使用时直接核销" };
const states = {
	listed: "在架",
	redeemed: "已兑换",
	pending: "待履约",
	used: "已完成",
	expired: "已过期",
};
const kinds = { single: "单选", multi: "多选", text: "文字" };
const showTime = (n) =>
	new Date(n).toLocaleString("zh-CN", {
		timeZone: "Asia/Shanghai",
		hour12: false,
	});
function el(tag, text, className) {
	const node = document.createElement(tag);
	if (text != null) node.textContent = text;
	if (className) node.className = className;
	return node;
}
function add(parent, tag, text, css) {
	const node = el(tag, text, css);
	parent.append(node);
	return node;
}
function disclosure(parent, title, open = false) {
	const box = add(parent, "details", null, "ps-disclosure");
	add(box, "summary", title);
	box.open = open;
	return box;
}
function field(parent, title, tag = "input", props = {}) {
	const label = add(parent, "label", null, "ps-field");
	add(label, "span", title);
	const input = add(label, tag);
	Object.assign(input, props);
	return input;
}
function select(parent, title, options, selected) {
	const control = field(parent, title, "select");
	for (const [value, name] of Object.entries(options))
		add(control, "option", name).value = value;
	if (selected != null) control.value = selected;
	return control;
}
function num(parent, title, value, min, max) {
	return field(parent, title, "input", {
		type: "number",
		required: true,
		min,
		max,
		step: 1,
		value,
	});
}
function area(parent, title, maxLength, value = "", required = false) {
	return field(parent, title, "textarea", {
		value,
		maxLength,
		required,
		rows: 2,
	});
}
function line(parent, title, maxLength, value = "") {
	return field(parent, title, "input", { value, maxLength, required: true });
}
function dayInput(parent, title, value, latest, required = true) {
	return field(parent, title, "input", {
		type: "date",
		value: value || "",
		max: latest,
		min: "1900-01-01",
		required,
	});
}
function button(parent, title, onclick) {
	const b = add(parent, "button", title);
	b.type = "button";
	b.addEventListener("click", onclick);
	return b;
}
function form(parent, title) {
	const block = title ? disclosure(parent, title) : parent;
	const form = add(block, "form", null, "ps-form");
	form.autocomplete = "off";
	return form;
}
function choiceList(parent, title, options) {
	return select(parent, title, Object.fromEntries(options.map((v) => [v, v])));
}
function card(parent, title) {
	const c = add(parent, "article", null, "ps-card");
	add(c, "h4", title);
	return c;
}
function blank(parent, message) {
	add(parent, "p", message, "ps-muted");
}

function wishImage(parent, wish) {
	if (!wish.cover) return;
	const img = add(parent, "img", null, "ps-wish-cover");
	img.alt = "";
	img.loading = "lazy";
	img.decoding = "async";
	img.src = "/api/story/shop/" + wish.id + "/cover";
	img.addEventListener("error", () => img.remove(), { once: true });
}
async function selectedCover(picker) {
	const file = picker.files?.[0];
	if (!file) return undefined;
	const { photoData } = await import("./photo-upload.js");
	return photoData(file);
}
function coverField(parent) {
	const picker = field(parent, "封面图片", "input", {
		type: "file",
		accept: photoAccept,
	});
	add(parent, "small", photoHint, "ps-muted");
	return picker;
}
function editCover(parent, wish, { api, render }) {
	const box = disclosure(parent, "设置封面");
	const f = form(box);
	const picker = coverField(f);
	const path = "/shop/" + wish.id + "/cover";
	const save = add(f, "button", "保存封面");
	save.type = "submit";
	picker.required = true;
	const status = add(box, "output");
	status.setAttribute("aria-live", "polite");
	const remove = wish.cover
		? button(box, "移除封面", () => change(true))
		: null;
	f.addEventListener("submit", (e) => {
		e.preventDefault();
		void change(false);
	});
	async function change(removing) {
		if (save.disabled) return;
		save.disabled = true;
		if (remove) remove.disabled = true;
		try {
			if (removing && !(await confirmStory("移除这张心愿封面？"))) return;
			if (removing) await api(path, { method: "DELETE" });
			else
				await api(path, {
					method: "PUT",
					body: { base64: await selectedCover(picker) },
				});
			await render();
		} catch (error) {
			status.textContent = error.message || "保存失败。";
		} finally {
			save.disabled = false;
			if (remove) remove.disabled = false;
		}
	}
}
export async function renderPersonal(
	panel,
	section,
	{ api, admin, wishId, returnPage },
) {
	const root = el("div", null, "ps-module");
	panel.replaceChildren(root);
	const params = new URLSearchParams();
	if (section === "shop" && returnPage > 1)
		params.set("catalog", String(returnPage));
	let drawVersion = 0;
	const render = async () => {
		const version = ++drawVersion;
		try {
			if (section === "shop" && wishId) {
				const wish = await api("/shop/" + wishId);
				if (version !== drawVersion) return;
				const detail = el("article", null, "ps-card ps-wish-detail");
				const back = add(detail, "a", "返回心意商城");
				back.href = "#shop";
				wishImage(detail, wish);
				add(detail, "h3", wish.title);
				add(detail, "p", wish.description);
				add(
					detail,
					"p",
					wish.price + " 心意 · " + modes[wish.mode],
					"ps-muted",
				);
				root.replaceChildren(detail);
				document.title = wish.title + " · Our Story";
				return;
			}
			const data = await api("/" + section + (params.size ? "?" + params : ""));
			if (version !== drawVersion) return;
			const view = el("div");
			const ctx = {
				root: view,
				data,
				admin,
				api,
				params,
				render,
				submit,
				pager,
			};
			if (section === "shop") renderShop(ctx);
			if (section === "affinity") renderAffinity(ctx);
			if (section === "cycles") renderCycles(ctx);
			const groups = ":scope > details, .ps-journal-tools > details";
			const expanded = new Set(
				Array.from(
					root.firstElementChild?.querySelectorAll(groups) ?? [],
					(box) => (box.open ? box.querySelector("summary").textContent : null),
				),
			);
			for (const box of view.querySelectorAll(groups))
				if (expanded.has(box.querySelector("summary").textContent))
					box.open = true;
			root.replaceChildren(view);
		} catch (e) {
			if (version !== drawVersion) return;
			root.replaceChildren(el("p", e.message || "读取失败。"));
			button(root, "重新读取", render);
		}
	};
	function pager(parent, key, page) {
		if (page.page === 1 && !page.more) return;
		const nav = add(parent, "div", null, "ps-actions");
		const jump = (n) => {
			params.set(key, String(n));
			void render();
		};
		if (page.page > 1) button(nav, "上一页", () => jump(page.page - 1));
		add(nav, "span", `第 ${page.page} 页`);
		if (page.more) button(nav, "下一页", () => jump(page.page + 1));
	}
	function submit(node, label, action, read, confirmMessage) {
		const go = add(node, "button", label);
		go.type = "submit";
		const message = add(node, "output");
		message.setAttribute("aria-live", "polite");
		let token;
		let previous;
		node.addEventListener("submit", async (event) => {
			event.preventDefault();
			if (go.disabled) return;
			go.disabled = true;
			if (confirmMessage && !(await confirmStory(confirmMessage))) {
				go.disabled = false;
				return;
			}
			message.textContent = "正在保存…";
			try {
				const body = await read();
				const snapshot = JSON.stringify(body);
				if (snapshot !== previous) {
					token = crypto.randomUUID();
					previous = snapshot;
				}
				await api(`/${section}/${action}`, {
					method: "POST",
					body: { ...body, token },
				});
				await render();
			} catch (e) {
				message.textContent = e.message || "保存失败，请重试。";
				go.disabled = false;
			}
		});
	}
	add(root, "p", "正在读取…", "ps-muted");
	await render();
}
function actionButton(ctx, parent, label, action, body, confirmMessage) {
	const node = form(parent);
	node.classList.add("ps-inline");
	ctx.submit(node, label, action, () => body, confirmMessage);
}
function renderShop(ctx) {
	const { root, data, admin, pager, submit } = ctx;
	if (!admin) {
		if (!data.catalog.items.length)
			add(root, "p", "暂时没有公开上架的心愿。", "sc-empty");
		const catalog = add(root, "div", null, "ps-catalog");
		catalog.dataset.listPage = data.catalog.page;
		for (const w of data.catalog.items) {
			const c = card(catalog, w.title);
			wishImage(c, w);
			const link = el("a", w.title);
			link.href = "#shop/" + w.id;
			c.querySelector("h4").replaceChildren(link);
			add(c, "p", w.description);
			add(c, "strong", w.price + " 心意", "ps-price");
			add(
				c,
				"p",
				modes[w.mode] + " · 截至 " + showTime(w.deadline),
				"ps-muted",
			);
		}
		pager(root, "catalog", data.catalog);
		return;
	}
	const cfg = data.settings;
	add(
		root,
		"p",
		"由管理员记录双方的心愿、兑换与履约。仅勾选公开的在架心愿会出现在访客目录。",
		"ps-muted",
	);
	const wallet = add(root, "div", null, "ps-wallet");
	for (const [role, walletData] of Object.entries(data.balances)) {
		const box = add(wallet, "div");
		add(box, "span", `${people[role]}可用心意`);
		add(box, "strong", String(walletData.available));
		if (role === "self") add(box, "small", `含本人心跳 ${walletData.taps} 点`);
	}
	const publish = form(root, "发布心愿");
	const preset = select(
		publish,
		"填入预设",
		{
			"": "自定义心愿",
			...Object.fromEntries(
				data.presets.items.filter((p) => p.active).map((p) => [p.id, p.title]),
			),
		},
		"",
	);
	const title = line(publish, "心愿名称", 80);
	const desc = area(publish, "约定内容", 500);
	const seller = select(publish, "由谁履约", people, "self");
	const mode = select(publish, "核销方式", modes);
	preset.addEventListener("change", () => {
		const p = data.presets.items.find((p) => String(p.id) === preset.value);
		if (p) {
			title.value = p.title;
			desc.value = p.description;
			mode.value = p.mode;
		}
	});
	const price = num(
		publish,
		"兑换心意",
		cfg.price_min,
		cfg.price_min,
		cfg.price_max,
	);
	const listing = num(publish, "上架天数", 30, 1, 3650);
	const valid = num(publish, "兑换后有效天数", 30, 1, 3650);
	const visible = field(publish, "公开上架", "input", { type: "checkbox" });
	const picture = coverField(publish);
	submit(publish, "上架", "publish", async () => ({
		cover: await selectedCover(picture),
		title: title.value,
		description: desc.value,
		seller: seller.value,
		mode: mode.value,
		price: +price.value,
		listingDays: +listing.value,
		validDays: +valid.value,
		visible: Number(visible.checked),
	}));
	const credit = form(root, "补录心意");
	const person = select(credit, "记入谁的账本", people);
	const amount = num(credit, "获得心意", 5, 1, 10000);
	const note = line(credit, "获得原因", 120);
	submit(credit, "记入账本", "credit", () => ({
		role: person.value,
		amount: +amount.value,
		note: note.value,
	}));
	const stock = add(root, "section");
	add(stock, "h3", "心愿与履约");
	if (!data.wishes.items.length)
		blank(stock, "还没有心愿。可以从预设发布第一件。");
	for (const w of data.wishes.items) {
		const c = card(stock, w.title);
		wishImage(c, w);
		editCover(c, w, ctx);
		add(c, "p", w.description);
		add(
			c,
			"p",
			[
				states[w.state],
				`${w.price} 心意`,
				w.visible ? "允许公开在架展示" : "仅管理员可见",
				`${people[w.seller]}履约`,
				modes[w.mode],
			].join(" · "),
			"ps-muted",
		);
		add(
			c,
			"small",
			w.state === "used"
				? `完成于 ${showTime(w.updated)}`
				: `有效至 ${showTime(w.deadline)}`,
		);
		const buyer = opposite(w.seller);
		if (w.state === "listed")
			actionButton(
				ctx,
				c,
				`记录${people[buyer]}兑换`,
				"redeem",
				{ id: w.id, role: buyer },
				`确认从${people[buyer]}的账本扣除 ${w.price} 心意？`,
			);
		if (w.state === "redeemed")
			actionButton(ctx, c, `记录${people[buyer]}使用`, "use", {
				id: w.id,
				role: buyer,
			});
		if (w.state === "pending") {
			actionButton(ctx, c, `记录${people[w.seller]}已履约`, "confirm", {
				id: w.id,
				role: w.seller,
			});
			actionButton(ctx, c, "撤回使用请求", "cancel", { id: w.id, role: buyer });
		}
	}
	pager(stock, "wishes", data.wishes);
	const presets = disclosure(root, "心愿预设");
	presetEditor(ctx, presets);
	for (const p of data.presets.items) {
		const row = disclosure(presets, p.title + (p.active ? "" : " · 停用"));
		presetEditor(ctx, row, p);
		actionButton(ctx, row, p.active ? "停用" : "启用", "toggle-preset", {
			id: p.id,
			active: 1 - p.active,
		});
		actionButton(
			ctx,
			row,
			"删除预设",
			"delete-preset",
			{ id: p.id },
			"删除这个预设？",
		);
	}
	pager(presets, "presets", data.presets);
	const ledger = disclosure(root, "心意流水");
	if (!data.ledger.items.length)
		blank(ledger, "问答奖励、兑换和手动补录将在这里列出。");
	for (const r of data.ledger.items)
		add(
			ledger,
			"p",
			showTime(r.created) +
				" · " +
				people[r.role] +
				" " +
				(r.change > 0 ? "+" : "") +
				r.change +
				" · " +
				r.note,
		);
	pager(ledger, "ledger", data.ledger);
	const settings = form(root, "商店设置");
	const min = num(settings, "最低标价", cfg.price_min, 1, 100000);
	const max = num(settings, "最高标价", cfg.price_max, 1, 100000);
	submit(settings, "保存标价范围", "settings", () => ({
		priceMin: +min.value,
		priceMax: +max.value,
	}));
}
function presetEditor({ submit }, parent, p) {
	const f = form(parent, p ? null : "新增预设");
	const t = line(f, "名称", 80, p?.title);
	const d = area(f, "内容", 500, p?.description);
	const m = select(f, "核销方式", modes, p?.mode);
	submit(f, p ? "保存预设" : "添加预设", "preset", () => ({
		id: p?.id,
		title: t.value,
		description: d.value,
		mode: m.value,
	}));
}
function renderAffinity(ctx) {
	const { root, data, submit, pager } = ctx;
	add(
		root,
		"p",
		"管理员可分别记录本人的答案和对方分享的答案。每个视角每天记一次。",
		"ps-muted",
	);
	const q = data.today;
	if (q) {
		const c = card(root, q.prompt);
		c.classList.add("ps-question");
		add(
			c,
			"p",
			q.day +
				" · " +
				q.category +
				" · " +
				kinds[q.kind] +
				" · 每个视角 " +
				q.reward +
				" 心意",
			"ps-muted",
		);
		for (const [role, label] of Object.entries(people)) {
			if (q[role] !== null) {
				add(c, "p", `${label}的答案：${answerText(q, q[role])}`);
				continue;
			}
			const f = form(c);
			const group = add(f, "fieldset");
			add(group, "legend", `${label}的答案（由管理员记录）`);
			let read;
			if (q.kind === "text") {
				const val = area(group, "回答", 1000, "", true);
				read = () => val.value;
			} else {
				const inputs = q.options.map((o, i) =>
					field(group, o, "input", {
						type: q.kind === "single" ? "radio" : "checkbox",
						name: "answer",
						value: String(i),
						required: q.kind === "single",
					}),
				);
				read = () => inputs.filter((i) => i.checked).map((i) => +i.value);
			}
			submit(f, `记录${label}的答案`, "answer", () => ({
				role,
				day: q.day,
				answer: read(),
			}));
		}
	} else blank(root, "题库中暂时没有启用的题目。");
	const history = disclosure(
		root,
		"作答回顾 · 共同作答 " +
			data.stats.paired +
			" 天，选择一致 " +
			data.stats.matches +
			" 天",
	);
	for (const [who, stats] of Object.entries(data.perspectives))
		add(
			history,
			"p",
			people[who] +
				"共记录 " +
				stats.total +
				" 天，近期连续 " +
				stats.streak +
				" 天。",
		);
	if (!data.history.items.length)
		blank(history, "以往记录会按日期显示在这里。");
	for (const day of data.history.items) {
		const c = card(history, `${day.day} · ${day.prompt}`);
		for (const [role, label] of Object.entries(people))
			add(
				c,
				"p",
				label +
					"：" +
					(day[role] === null ? "未记录" : answerText(day, day[role])),
			);
	}
	pager(history, "history", data.history);
	const f = form(root, "添加题目");
	const creator = select(f, "出题视角", people);
	const category = line(f, "分类", 30, "日常");
	const prompt = line(f, "题目", 300);
	const kind = select(f, "题型", kinds);
	const opts = area(f, "选择题选项（每行一项，2–8 项）", 808);
	kind.onchange = () => {
		opts.closest("label").hidden = kind.value === "text";
	};
	submit(f, "加入题库", "question", () => ({
		creator: creator.value,
		category: category.value,
		prompt: prompt.value,
		kind: kind.value,
		options: opts.value
			.trim()
			.split(/\r?\n/)
			.map((v) => v.trim())
			.filter(Boolean),
	}));
	const bank = disclosure(root, "管理题库");
	for (const item of data.bank.items) {
		const c = card(bank, item.prompt);
		add(
			c,
			"small",
			[
				kinds[item.kind],
				people[item.creator] || "系统预设",
				item.active ? "已启用" : "已停用",
			].join(" · "),
		);
		actionButton(ctx, c, item.active ? "停用" : "启用", "toggle-question", {
			id: item.id,
			active: 1 - item.active,
		});
	}
	pager(bank, "bank", data.bank);
	const setup = form(root, "问答设置");
	const reward = num(
		setup,
		"每个视角答题奖励（下道每日题生效）",
		data.reward,
		1,
		20,
	);
	submit(setup, "保存奖励", "settings", () => ({ reward: +reward.value }));
}
const answerText = (q, answer) =>
	Array.isArray(answer) ? answer.map((i) => q.options[i]).join("、") : answer;

function renderCycles(ctx) {
	const { root, params, render, data, pager, submit } = ctx;
	const overview = add(root, "div", null, "ps-cycle-overview");
	const journalTools = add(overview, "div", null, "ps-journal-tools");
	const who = select(journalTools, "正在查看的记录对象", people, data.role);
	who.onchange = () => {
		params.set("role", who.value);
		params.delete("periods");
		params.delete("logs");
		void render();
	};
	add(
		journalTools,
		"p",
		"此处的经期和日记仅管理员可读写，由管理员按所选对象记录。",
		"ps-muted",
	);
	const s = data.stats;
	const status = card(
		journalTools,
		data.current
			? data.current.end
				? "上次经期已结束"
				: "本次经期进行中"
			: "尚无经期记录",
	);
	if (data.current) {
		add(
			status,
			"p",
			"最近开始于 " +
				data.current.start +
				(s.cycleDay ? ` · 周期第 ${s.cycleDay} 天` : ""),
		);
		add(
			status,
			"small",
			"下次开始参考窗口 " +
				s.windowStart +
				" 至 " +
				s.windowEnd +
				"，" +
				(s.samples
					? `根据最近 ${s.samples} 次有效间隔计算。`
					: `根据设定的 ${s.fallback} 天计算。`),
		);
	}
	add(
		status,
		"p",
		"共 " +
			s.count +
			" 次记录，已结束 " +
			s.complete +
			" 次" +
			(s.averagePeriod !== null ? ` · 平均经期 ${s.averagePeriod} 天` : "") +
			(s.average !== null
				? " · 平均周期 " +
					s.average +
					" 天（" +
					s.shortest +
					"–" +
					s.longest +
					" 天）"
				: ""),
	);
	periodEditor(ctx, journalTools);
	const journal = diaryEditor(ctx, journalTools);
	const calendar = add(overview, "section", null, "ps-month");
	add(calendar, "h3", "月历");
	const month = field(calendar, "月份", "input", {
		type: "month",
		value: data.calendar.month,
	});
	month.onchange = () => {
		if (month.value) {
			params.set("month", month.value);
			void render();
		}
	};
	add(calendar, "small", "● 已记经期　✎ 有日记　选择日期可补记日记。");
	const grid = add(calendar, "div", null, "ps-calendar");
	function showSelection() {
		const active = journal.form.parentElement.open ? journal.day.value : null;
		for (const choice of grid.querySelectorAll("button")) {
			choice.setAttribute(
				"aria-pressed",
				String(choice.dataset.day === active),
			);
		}
	}
	journal.day.addEventListener("change", showSelection);
	journal.form.parentElement.addEventListener("toggle", showSelection);
	for (const day of "一二三四五六日") add(grid, "span", day);
	const m = data.calendar.month;
	const start = new Date(`${m}-01T00:00:00Z`);
	const count = new Date(
		Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
	).getUTCDate();
	for (let i = 0; i < (start.getUTCDay() + 6) % 7; i++) add(grid, "span", "");
	for (let d = 1; d <= count; d++) {
		const stamp = `${m}-${String(d).padStart(2, "0")}`;
		const period = data.calendar.periods.some(
			(p) => p.start <= stamp && stamp <= (p.end ?? data.today),
		);
		const noted = data.calendar.logDates.includes(stamp);
		const day = button(grid, String(d), () => {
			journal.day.value = stamp;
			journal.form.parentElement.open = true;
			showSelection();
			journal.day.focus({ preventScroll: true });
			journal.day.scrollIntoView?.({ block: "nearest" });
		});
		day.dataset.day = stamp;
		day.setAttribute("aria-pressed", "false");
		day.disabled = stamp > data.today;
		if (period || noted) {
			const mark = add(day, "span", (period ? "●" : "") + (noted ? "✎" : ""));
			mark.setAttribute("aria-hidden", "true");
		}
		day.setAttribute(
			"aria-label",
			stamp + (period ? "，已记经期" : "") + (noted ? "，有日记" : ""),
		);
		if (stamp === data.today) day.setAttribute("aria-current", "date");
	}
	const history = disclosure(root, "经期记录", true);
	if (!data.periods.items.length)
		blank(history, "暂无记录，可以从今天开始，也可以补记以往经期。");
	for (const row of data.periods.items) {
		const c = card(history, `${row.start} 至 ${row.end || "进行中"}`);
		if (row.note) add(c, "p", row.note);
		periodEditor(ctx, c, row);
		if (!row.end)
			actionButton(ctx, c, "记录今天结束", "period", {
				id: row.id,
				role: data.role,
				start: row.start,
				end: data.today,
				note: row.note,
			});
		actionButton(
			ctx,
			c,
			"删除经期",
			"delete-period",
			{ id: row.id, role: data.role },
			"删除这一条经期记录？",
		);
	}
	pager(history, "periods", data.periods);
	const logs = disclosure(root, "日记", true);
	if (!data.logs.items.length) blank(logs, "暂无日记。");
	for (const row of data.logs.items) {
		const entry = row.entry;
		const c = card(logs, row.day);
		const metrics = [
			entry.flow === "未填" ? "" : `经量${entry.flow}`,
			entry.mood === "未填" ? "" : `心情${entry.mood}`,
			`不适 ${entry.pain}/3`,
			...entry.symptoms,
		];
		add(c, "p", metrics.filter(Boolean).join(" · "));
		if (entry.intimacy)
			add(
				c,
				"p",
				"亲密互动 " +
					entry.intimacy.count +
					" 次 · " +
					entry.intimacy.protection +
					" · " +
					entry.intimacy.outcome,
			);
		if (entry.note) add(c, "p", entry.note);
		diaryEditor(ctx, c, row);
		actionButton(
			ctx,
			c,
			"删除日记",
			"delete-log",
			{ id: row.id, role: data.role },
			"删除这一条日记？",
		);
	}
	pager(logs, "logs", data.logs);
	const settings = form(root, "周期设置");
	const length = num(
		settings,
		"尚无有效间隔时使用的周期天数",
		s.fallback,
		15,
		60,
	);
	submit(settings, "保存周期天数", "settings", () => ({
		cycleDays: +length.value,
	}));
}
function periodEditor({ data, submit }, parent, row) {
	const f = form(parent, row ? "修改经期" : "记录经期");
	const start = dayInput(f, "开始日期", row?.start || data.today, data.today);
	const end = dayInput(
		f,
		"结束日期（进行中可留空）",
		row?.end,
		data.today,
		false,
	);
	const note = area(f, "备注", 500, row?.note);
	submit(f, "保存经期", "period", () => ({
		id: row?.id,
		role: data.role,
		start: start.value,
		end: end.value,
		note: note.value,
	}));
	return f;
}
function diaryEditor({ data, submit }, parent, row) {
	const e = row?.entry;
	const values = data.choices;
	const f = form(parent, row ? "修改日记" : "写日记");
	const day = dayInput(f, "日期", row?.day || data.today, data.today);
	const flow = choiceList(f, "经量", values.flows);
	const mood = choiceList(f, "心情", values.moods);
	const pain = select(
		f,
		"不适程度",
		{ 0: "无", 1: "轻微", 2: "明显", 3: "较重" },
		String(e?.pain ?? 0),
	);
	if (e) {
		flow.value = e.flow;
		mood.value = e.mood;
	}
	const group = add(f, "fieldset");
	add(group, "legend", "症状");
	const symptoms = values.symptoms.map((s) =>
		field(group, s, "input", {
			type: "checkbox",
			value: s,
			checked: e?.symptoms.includes(s) ?? false,
		}),
	);
	const note = area(f, "补充说明", 300, e?.note);
	const record = field(f, "记录亲密互动", "input", {
		type: "checkbox",
		checked: !!e?.intimacy,
	});
	const privacy = add(f, "fieldset");
	add(privacy, "legend", "亲密互动");
	const count = num(privacy, "次数", e?.intimacy?.count ?? 1, 1, 99);
	const protection = choiceList(privacy, "安全措施", values.protections);
	const outcome = choiceList(privacy, "结束方式", values.outcomes);
	if (e?.intimacy) {
		protection.value = e.intimacy.protection;
		outcome.value = e.intimacy.outcome;
	}
	record.onchange = () => {
		privacy.hidden = !record.checked;
		privacy.disabled = !record.checked;
	};
	record.onchange();
	submit(f, "保存日记", "log", () => ({
		id: row?.id,
		role: data.role,
		day: day.value,
		flow: flow.value,
		mood: mood.value,
		pain: +pain.value,
		symptoms: symptoms.filter((s) => s.checked).map((s) => s.value),
		note: note.value,
		intimacy: record.checked
			? {
					count: +count.value,
					protection: protection.value,
					outcome: outcome.value,
				}
			: null,
	}));
	return { form: f, day };
}
