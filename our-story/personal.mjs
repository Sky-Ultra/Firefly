import { photoBase64Limit } from "../public/our-story/photo-format.js";
// Native SQLite port of OurStory's wish shop, affinity journal and cycle journal.
// Default prompts and wish presets © 2026 Keeleycenc, MIT (see ./LICENSE).
import { initWishCovers, storeWishCover } from "./wish-covers.mjs";
import { digest, fail } from "./security.mjs";

const DAY = 86400000;
const today = () => new Date(Date.now() + DAY / 3).toISOString().slice(0, 10);
const offsetDate = (date, days) =>
	new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);
const distance = (a, b) => (Date.parse(b) - Date.parse(a)) / DAY;
const rows = (sql, query, ...args) => [...sql.exec(query, ...args)];
const first = (sql, query, ...args) => rows(sql, query, ...args)[0];
const required = (row) => row ?? fail(404, "找不到这条记录。");
const text = (value, max, min = 1) => {
	if (
		typeof value !== "string" ||
		value.trim().length < min ||
		value.trim().length > max
	)
		fail(400, "请检查文字的长度。");
	return value.trim();
};
const choice = (value, allowed) => {
	if (!allowed.includes(value)) fail(400, "选择的选项无效。");
	return value;
};
const role = (value) => choice(value, ["self", "partner"]);
const number = (value, min, max) => {
	if (!Number.isSafeInteger(value) || value < min || value > max)
		fail(400, "数值超出允许范围。");
	return value;
};
const date = (value) => {
	if (
		typeof value !== "string" ||
		!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
		value < "1900-01-01" ||
		value > today() ||
		!Number.isFinite(Date.parse(value)) ||
		offsetDate(value, 0) !== value
	)
		fail(400, "请选择有效日期，最晚可选今天。");
	return value;
};
const mode = (value) => choice(value, ["confirm", "instant"]);
const idOf = (body) => number(body.id, 1, Number.MAX_SAFE_INTEGER);
const defaultPresets = [
	["立刻听话", "可以让对方答应你一件小事，这次听你的"],
	["按摩十五分钟", "哪里累就告诉我，至少认真按满十五分钟"],
	["小跑腿", "有件懒得出门办的事，就交给我"],
	["一份小惊喜", "不用提前知道是什么，给我一次偷偷准备惊喜的机会"],
	["奶茶券", "想喝奶茶的时候用，这一杯我请"],
	["甜品券", "想吃点甜的时候用，这一份我来安排"],
	["小红包", "给你一个收红包的理由，金额看我心情"],
	["电影之夜", "今晚挑一部想看的电影，一起安安静静看完"],
	["游戏陪玩", "陪你打一会你想玩的游戏，认真上分不摆烂"],
	["发张现在的你", "不用特意准备，给我看看此刻的你", "instant"],
	["分享今天的小事", "挑一件今天发生的小事，认真讲给我听", "instant"],
];
const defaultQuestions = [
	[
		"日常",
		"忙碌的一天结束后，你更期待怎样的相处？",
		"一起聊聊今天",
		"安静地待在一起",
		"出去走走",
		"各自放松，但陪在彼此身边",
	],
	[
		"爱情",
		"对你来说，哪一种表达最容易让你感受到爱？",
		"认真倾听",
		"主动拥抱",
		"记住细节",
		"花时间陪伴",
		"实际行动",
		"直接说出爱意",
	],
	[
		"回忆",
		"如果只能留下一类共同回忆，你会选择哪一种？",
		"初识时的心动",
		"一起旅行的日子",
		"平凡却开心的日常",
		"共同经历的重要时刻",
		"一起走过的困难",
	],
	[
		"未来",
		"你更期待未来的两个人过怎样的生活？",
		"安稳而温暖",
		"自由而有趣",
		"一起不断成长",
		"经常探索新的地方",
		"简单自在就很好",
	],
	[
		"旅行出游",
		"旅行时，你更喜欢哪一种节奏？",
		"提前规划好行程",
		"只定大方向，边走边决定",
		"完全随心，不做计划",
	],
	[
		"兴趣偏好",
		"如果要培养一个共同爱好，你更愿意从哪一类开始？",
		"运动健身",
		"电影音乐",
		"摄影记录",
		"美食烹饪",
		"游戏娱乐",
		"户外探索",
	],
	[
		"相处方式",
		"发生分歧时，你更倾向于怎样处理？",
		"当下说清楚",
		"先冷静，再沟通",
		"谁更在意就优先照顾谁的感受",
	],
	[
		"默契挑战",
		"如果让你替 TA 选一份惊喜，你觉得自己最有把握选对哪一种？",
		"一顿喜欢的食物",
		"一件想要很久的东西",
		"一次临时出游",
		"一段只属于两个人的时间",
		"一个完全意料之外的安排",
	],
];

export function initPersonal(sql) {
	for (const ddl of [
		"CREATE TABLE IF NOT EXISTS ps_config(id INTEGER PRIMARY KEY, price_min INTEGER, price_max INTEGER, reward INTEGER, cycle_days INTEGER)",
		"CREATE TABLE IF NOT EXISTS ps_requests(token TEXT PRIMARY KEY, digest TEXT NOT NULL)",
		"CREATE TABLE IF NOT EXISTS ps_presets(id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, description TEXT, mode TEXT, active INTEGER DEFAULT 1)",
		"CREATE TABLE IF NOT EXISTS ps_wishes(id INTEGER PRIMARY KEY, title TEXT, description TEXT, mode TEXT, seller TEXT, price INTEGER, visible INTEGER, state TEXT, deadline INTEGER, valid_days INTEGER, updated INTEGER)",
		"CREATE INDEX IF NOT EXISTS ps_wish_catalog ON ps_wishes(visible,state,id)",
		"CREATE TABLE IF NOT EXISTS ps_points(id INTEGER PRIMARY KEY, role TEXT, change INTEGER, note TEXT, source TEXT UNIQUE, created INTEGER)",
		"CREATE INDEX IF NOT EXISTS ps_points_by_role ON ps_points(role)",
		"CREATE TABLE IF NOT EXISTS ps_questions(id INTEGER PRIMARY KEY, category TEXT, prompt TEXT, kind TEXT, options TEXT, active INTEGER DEFAULT 1, creator TEXT DEFAULT 'preset')",
		"CREATE TABLE IF NOT EXISTS ps_daily(day TEXT PRIMARY KEY, question INTEGER, reward INTEGER)",
		"CREATE INDEX IF NOT EXISTS ps_daily_question ON ps_daily(question,day)",
		"CREATE TABLE IF NOT EXISTS ps_answers(day TEXT, role TEXT, answer TEXT, created INTEGER, PRIMARY KEY(day,role))",
		"CREATE TABLE IF NOT EXISTS ps_periods(id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, start TEXT, end TEXT, note TEXT)",
		"CREATE INDEX IF NOT EXISTS ps_period_by_start ON ps_periods(role,start)",
		"CREATE TABLE IF NOT EXISTS ps_diary(id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, day TEXT, entry TEXT)",
		"CREATE INDEX IF NOT EXISTS ps_diary_by_day ON ps_diary(role,day)",
	])
		sql.exec(ddl);
	initWishCovers(sql);
	if (first(sql, "SELECT id FROM ps_config WHERE id=1")) return;
	for (const [title, description, redeemMode = "confirm"] of defaultPresets)
		sql.exec(
			"INSERT INTO ps_presets(title,description,mode) VALUES(?,?,?)",
			title,
			description,
			redeemMode,
		);
	for (const [category, prompt, ...options] of defaultQuestions)
		sql.exec(
			"INSERT INTO ps_questions(category,prompt,kind,options) VALUES(?,?,'single',?)",
			category,
			prompt,
			JSON.stringify(options),
		);
	sql.exec("INSERT INTO ps_config VALUES(1,5,500,5,28)");
}

function page(sql, params, name, query, ...args) {
	const index = number(Number(params.get(name) || 1), 1, 1000000);
	const result = rows(
		sql,
		`${query} LIMIT 21 OFFSET ?`,
		...args,
		(index - 1) * 20,
	);
	return { items: result.slice(0, 20), more: result.length > 20, page: index };
}
const config = (sql) =>
	first(
		sql,
		"SELECT price_min,price_max,reward,cycle_days FROM ps_config WHERE id=1",
	);
const otherRole = (value) => (value === "self" ? "partner" : "self");
function balance(sql, who) {
	const { sum } = first(
		sql,
		"SELECT COALESCE(SUM(change),0) AS sum FROM ps_points WHERE role=?",
		who,
	);
	const taps =
		who === "self"
			? (first(sql, "SELECT owner_taps FROM story_heart_totals WHERE id=1")
					?.owner_taps ?? 0)
			: 0;
	return { available: sum + taps, taps };
}
function credit(sql, who, amount, note, source) {
	sql.exec(
		"INSERT INTO ps_points(role,change,note,source,created) VALUES(?,?,?,?,?)",
		who,
		amount,
		note,
		source,
		Date.now(),
	);
}
function shop(sql, params, admin) {
	const catalog = page(
		sql,
		params,
		"catalog",
		"SELECT id,title,description,price,mode,deadline,(SELECT wishId FROM ps_wish_covers WHERE wishId=ps_wishes.id) AS cover FROM ps_wishes WHERE visible=1 AND state='listed' AND deadline>? ORDER BY id DESC",
		Date.now(),
	);
	if (!admin) return { catalog };
	const wishes = page(
		sql,
		params,
		"wishes",
		"SELECT w.*,(SELECT wishId FROM ps_wish_covers WHERE wishId=w.id) AS cover FROM ps_wishes w ORDER BY id DESC",
	);
	for (const w of wishes.items)
		if (w.state !== "used" && w.deadline <= Date.now()) w.state = "expired";
	return {
		catalog,
		wishes,
		settings: config(sql),
		presets: page(
			sql,
			params,
			"presets",
			"SELECT * FROM ps_presets ORDER BY id DESC",
		),
		balances: { self: balance(sql, "self"), partner: balance(sql, "partner") },
		ledger: page(
			sql,
			params,
			"ledger",
			"SELECT role,change,note,created FROM ps_points ORDER BY id DESC",
		),
	};
}

function writeShop(sql, action, b) {
	const cfg = config(sql);
	const now = Date.now();
	switch (action) {
		case "settings": {
			const min = number(b.priceMin, 1, 100000);
			sql.exec(
				"UPDATE ps_config SET price_min=?,price_max=? WHERE id=1",
				min,
				number(b.priceMax, min, 100000),
			);
			return;
		}
		case "credit":
			credit(
				sql,
				role(b.role),
				number(b.amount, 1, 10000),
				text(b.note, 120),
				`manual:${b.token}`,
			);
			return;
		case "preset": {
			const fields = [
				text(b.title, 80),
				text(b.description, 500, 0),
				mode(b.mode),
			];
			if (b.id != null) {
				required(first(sql, "SELECT id FROM ps_presets WHERE id=?", idOf(b)));
				sql.exec(
					"UPDATE ps_presets SET title=?, description=?, mode=? WHERE id=?",
					...fields,
					b.id,
				);
			} else
				sql.exec(
					"INSERT INTO ps_presets(title,description,mode) VALUES(?,?,?)",
					...fields,
				);
			return;
		}
		case "toggle-preset":
		case "delete-preset":
			required(first(sql, "SELECT id FROM ps_presets WHERE id=?", idOf(b)));
			if (action === "toggle-preset")
				sql.exec(
					"UPDATE ps_presets SET active=? WHERE id=?",
					number(b.active, 0, 1),
					b.id,
				);
			else sql.exec("DELETE FROM ps_presets WHERE id=?", b.id);
			return;
		case "publish": {
			const fields = [
				text(b.title, 80),
				text(b.description, 500, 0),
				mode(b.mode),
				role(b.seller),
				number(b.price, cfg.price_min, cfg.price_max),
				number(b.visible, 0, 1),
				now + number(b.listingDays, 1, 3650) * DAY,
				number(b.validDays, 1, 3650),
				now,
			];
			const [wish] = sql.exec(
				"INSERT INTO ps_wishes(title,description,mode,seller,price,visible,state,deadline,valid_days,updated) VALUES(?,?,?,?,?,?,'listed',?,?,?) RETURNING id",
				...fields,
			);
			if (b.cover != null) storeWishCover(sql, wish.id, b.cover);
			return;
		}
		case "redeem":
		case "use":
		case "confirm":
		case "cancel": {
			const w = required(
				first(sql, "SELECT * FROM ps_wishes WHERE id=?", idOf(b)),
			);
			if (w.deadline <= now || w.state === "used")
				fail(409, "心愿已完成或过期。");
			const buyer = otherRole(w.seller);
			const transitions = {
				redeem: ["listed", "redeemed", buyer],
				use: ["redeemed", w.mode === "instant" ? "used" : "pending", buyer],
				confirm: ["pending", "used", w.seller],
				cancel: ["pending", "redeemed", buyer],
			};
			const [from, to, actor] = transitions[action];
			if (from !== w.state || role(b.role) !== actor)
				fail(409, "请核对当前状态和代记对象。");
			if (action === "redeem") {
				if (balance(sql, buyer).available < w.price)
					fail(409, "兑换方心意余额不足。");
				credit(sql, buyer, -w.price, `兑换「${w.title}」`, `wish:${w.id}`);
			}
			sql.exec(
				"UPDATE ps_wishes SET state=?,deadline=?,updated=? WHERE id=?",
				to,
				action === "redeem" ? now + w.valid_days * DAY : w.deadline,
				now,
				w.id,
			);
			return;
		}
		default:
			fail(404, "没有此操作。");
	}
}

function ensureDaily(sql, day) {
	if (first(sql, "SELECT day FROM ps_daily WHERE day=?", day)) return;
	const next = first(
		sql,
		"SELECT q.id FROM ps_questions q LEFT JOIN ps_daily d ON d.question=q.id WHERE q.active=1 GROUP BY q.id ORDER BY MAX(d.day) ASC, q.id ASC LIMIT 1",
	);
	if (next)
		sql.exec(
			"INSERT INTO ps_daily(day,question,reward) SELECT ?,?,reward FROM ps_config WHERE id=1",
			day,
			next.id,
		);
}
const dailyQuery = `SELECT d.day,d.reward,q.category,q.prompt,q.kind,q.options,
	a.answer AS self,b.answer AS partner FROM ps_daily d JOIN ps_questions q ON q.id=d.question
	LEFT JOIN ps_answers a ON a.day=d.day AND a.role='self'
	LEFT JOIN ps_answers b ON b.day=d.day AND b.role='partner'`;
function decodeDay(row) {
	if (!row) return null;
	return {
		...row,
		options: JSON.parse(row.options),
		self: JSON.parse(row.self),
		partner: JSON.parse(row.partner),
	};
}
function answerStats(sql, who, day) {
	// Number the recorded dates backwards. Contiguous dates have the same group.
	return first(
		sql,
		`WITH ranked AS (
		SELECT day,JULIANDAY(day)+ROW_NUMBER() OVER(ORDER BY day DESC) AS grp
		FROM ps_answers WHERE role=?
	), latest AS (SELECT day,grp FROM ranked ORDER BY day DESC LIMIT 1)
	SELECT COUNT(*) AS total,COALESCE(SUM(grp=(SELECT grp FROM latest) AND
		(SELECT day FROM latest)>=?),0) AS streak FROM ranked`,
		who,
		offsetDate(day, -1),
	);
}
function affinity(sql, params) {
	const day = today();
	ensureDaily(sql, day);
	const history = page(
		sql,
		params,
		"history",
		dailyQuery +
			" WHERE d.day<? AND (a.day IS NOT NULL OR b.day IS NOT NULL) ORDER BY d.day DESC",
		day,
	);
	history.items = history.items.map(decodeDay);
	const stats = first(
		sql,
		`SELECT COUNT(*) AS paired, COALESCE(SUM(q.kind!='text' AND a.answer=b.answer),0) AS matches
		FROM ps_answers a JOIN ps_answers b ON a.day=b.day AND a.role='self' AND b.role='partner'
		JOIN ps_daily d ON a.day=d.day JOIN ps_questions q ON d.question=q.id`,
	);
	return {
		today: decodeDay(first(sql, `${dailyQuery} WHERE d.day=?`, day)),
		history,
		stats,
		perspectives: {
			self: answerStats(sql, "self", day),
			partner: answerStats(sql, "partner", day),
		},
		reward: config(sql).reward,
		bank: page(
			sql,
			params,
			"bank",
			"SELECT id,prompt,creator,kind,active FROM ps_questions ORDER BY id DESC",
		),
	};
}
function writeAffinity(sql, action, b) {
	switch (action) {
		case "settings":
			sql.exec(
				"UPDATE ps_config SET reward=? WHERE id=1",
				number(b.reward, 1, 20),
			);
			return;
		case "question": {
			const kind = choice(b.kind, ["single", "multi", "text"]);
			let options = [];
			if (kind !== "text") {
				if (
					!Array.isArray(b.options) ||
					b.options.length < 2 ||
					b.options.length > 8
				)
					fail(400, "选择题需要 2 至 8 个选项。");
				options = b.options.map((v) => text(v, 100));
				if (new Set(options).size !== options.length) fail(400, "选项有重复。");
			}
			sql.exec(
				"INSERT INTO ps_questions(category,prompt,kind,options,creator) VALUES(?,?,?,?,?)",
				text(b.category, 30),
				text(b.prompt, 300),
				kind,
				JSON.stringify(options),
				role(b.creator),
			);
			return;
		}
		case "toggle-question":
			required(first(sql, "SELECT id FROM ps_questions WHERE id=?", idOf(b)));
			sql.exec(
				"UPDATE ps_questions SET active=? WHERE id=?",
				number(b.active, 0, 1),
				b.id,
			);
			return;
		case "answer": {
			const day = date(b.day);
			if (day !== today()) fail(409, "日期已切换，请打开今天的题目。");
			ensureDaily(sql, day);
			const q = required(
				first(
					sql,
					"SELECT q.kind,q.options,d.reward FROM ps_daily d JOIN ps_questions q ON q.id=d.question WHERE day=?",
					day,
				),
			);
			const who = role(b.role);
			if (
				first(
					sql,
					"SELECT day FROM ps_answers WHERE day=? AND role=?",
					day,
					who,
				)
			)
				fail(409, "这个视角今天已经记录过了。");
			let value;
			if (q.kind === "text") value = text(b.answer, 1000);
			else {
				const options = JSON.parse(q.options);
				if (
					!Array.isArray(b.answer) ||
					b.answer.length < 1 ||
					b.answer.length > options.length ||
					(q.kind === "single" && b.answer.length !== 1)
				)
					fail(400, "请选择题目要求的答案数量。");
				value = b.answer
					.map((v) => number(v, 0, options.length - 1))
					.sort((a, c) => a - c);
				if (new Set(value).size !== value.length) fail(400, "答案有重复。");
			}
			sql.exec(
				"INSERT INTO ps_answers VALUES(?,?,?,?)",
				day,
				who,
				JSON.stringify(value),
				Date.now(),
			);
			credit(sql, who, q.reward, `心有灵犀 · ${day}`, `answer:${day}:${who}`);
			return;
		}
		default:
			fail(404, "没有此操作。");
	}
}

const flows = ["未填", "点滴", "偏少", "适中", "偏多"];
const moods = ["未填", "状态不错", "平静", "低落", "容易烦躁", "疲惫"];
const symptoms = [
	"腹痛",
	"腰酸",
	"头痛",
	"胸胀",
	"乏力",
	"恶心",
	"长痘",
	"胃口变化",
	"失眠",
	"情绪起伏",
];
const protections = ["未记录", "安全套", "其他措施", "未采取"];
const outcomes = ["未记录", "体外", "体内", "其它"];
function cycles(sql, params) {
	const who = role(params.get("role") || "self");
	const periods = page(
		sql,
		params,
		"periods",
		"SELECT * FROM ps_periods WHERE role=? ORDER BY start DESC",
		who,
	);
	const logs = page(
		sql,
		params,
		"logs",
		"SELECT * FROM ps_diary WHERE role=? ORDER BY day DESC,id DESC",
		who,
	);
	logs.items = logs.items.map((l) => ({ ...l, entry: JSON.parse(l.entry) }));
	const lengths = rows(
		sql,
		`SELECT days FROM (SELECT start,JULIANDAY(start)-JULIANDAY(LAG(start) OVER (ORDER BY start)) AS days
		FROM ps_periods WHERE role=?) WHERE days BETWEEN 15 AND 60 ORDER BY start DESC LIMIT 12`,
		who,
	).map((item) => item.days);
	const agg = first(
		sql,
		"SELECT COUNT(*) AS count,COUNT(end) AS complete FROM ps_periods WHERE role=?",
		who,
	);
	agg.averagePeriod = first(
		sql,
		`SELECT ROUND(AVG(days),1) AS days FROM (SELECT JULIANDAY(end)-JULIANDAY(start)+1 AS days
		FROM ps_periods WHERE role=? AND JULIANDAY(end)-JULIANDAY(start) BETWEEN 0 AND 14 ORDER BY start DESC LIMIT 12)`,
		who,
	).days;
	const current = first(
		sql,
		"SELECT start,end FROM ps_periods WHERE role=? ORDER BY start DESC LIMIT 1",
		who,
	);
	const fallback = config(sql).cycle_days;
	const average = lengths.length
		? Math.round(lengths.reduce((a, b) => a + b, 0) / lengths.length)
		: null;
	const expected = current
		? offsetDate(current.start, average ?? fallback)
		: null;
	const swing = lengths.length
		? Math.round(
				lengths.reduce((sum, len) => sum + Math.abs(len - average), 0) /
					lengths.length,
			)
		: null;
	const half =
		lengths.length === 0
			? 4
			: lengths.length === 1
				? 2
				: Math.max(1, Math.min(swing, 4));
	const windowStart = expected ? offsetDate(expected, -half) : null;
	const windowEnd = expected ? offsetDate(expected, half) : null;
	const day = today();
	const month = params.get("month") || day.slice(0, 7);
	if (!/^\d{4}-(?:0[1-9]|1[012])$/.test(month)) fail(400, "月份无效。");
	const calendar = {
		month,
		periods: rows(
			sql,
			"SELECT start,end FROM ps_periods WHERE role=? AND start<=? AND COALESCE(end,?)>=? ORDER BY start",
			who,
			`${month}-31`,
			day,
			`${month}-01`,
		),
		logDates: rows(
			sql,
			"SELECT DISTINCT day FROM ps_diary WHERE role=? AND day BETWEEN ? AND ? ORDER BY day",
			who,
			`${month}-01`,
			`${month}-31`,
		).map((l) => l.day),
	};
	return {
		role: who,
		today: day,
		current,
		periods,
		logs,
		calendar,
		choices: { flows, moods, symptoms, protections, outcomes },
		stats: {
			...agg,
			average,
			shortest: lengths.length ? Math.min(...lengths) : null,
			longest: lengths.length ? Math.max(...lengths) : null,
			expected,
			windowStart,
			windowEnd,
			swing,
			samples: lengths.length,
			fallback,
			cycleDay:
				current && distance(current.start, day) < 75
					? distance(current.start, day) + 1
					: null,
		},
	};
}
function savePeriod(sql, b) {
	const who = role(b.role);
	const start = date(b.start);
	const end = b.end ? date(b.end) : null;
	if (end && end < start) fail(400, "结束日期早于开始日期。");
	const id = b.id != null ? idOf(b) : 0;
	if (id)
		required(
			first(sql, "SELECT id FROM ps_periods WHERE id=? AND role=?", id, who),
		);
	if (
		first(
			sql,
			"SELECT id FROM ps_periods WHERE role=? AND id<>? AND start<=COALESCE(?,'9999-12-31') AND COALESCE(end,'9999-12-31')>=?",
			who,
			id,
			end,
			start,
		)
	)
		fail(409, "和已有经期重叠，请核对开始与结束日期。");
	const note = text(b.note, 500, 0);
	if (id)
		sql.exec(
			"UPDATE ps_periods SET start=?,end=?,note=? WHERE id=?",
			start,
			end,
			note,
			id,
		);
	else
		sql.exec(
			"INSERT INTO ps_periods(role,start,end,note) VALUES(?,?,?,?)",
			who,
			start,
			end,
			note,
		);
}
function writeCycles(sql, action, b) {
	switch (action) {
		case "settings":
			sql.exec(
				"UPDATE ps_config SET cycle_days=? WHERE id=1",
				number(b.cycleDays, 15, 60),
			);
			return;
		case "period":
			savePeriod(sql, b);
			return;
		case "delete-period":
		case "delete-log": {
			const table = action === "delete-period" ? "ps_periods" : "ps_diary";
			required(
				first(
					sql,
					`SELECT id FROM ${table} WHERE id=? AND role=?`,
					idOf(b),
					role(b.role),
				),
			);
			sql.exec(`DELETE FROM ${table} WHERE id=?`, b.id);
			return;
		}
		case "log": {
			const day = date(b.day);
			const who = role(b.role);
			if (!Array.isArray(b.symptoms) || b.symptoms.length > symptoms.length)
				fail(400, "症状选择无效。");
			const entry = {
				flow: choice(b.flow, flows),
				mood: choice(b.mood, moods),
				pain: number(b.pain, 0, 3),
				symptoms: [...new Set(b.symptoms.map((v) => choice(v, symptoms)))],
				note: text(b.note, 300, 0),
				intimacy: null,
			};
			if (b.intimacy != null)
				entry.intimacy = {
					count: number(b.intimacy.count, 1, 99),
					protection: choice(b.intimacy.protection, protections),
					outcome: choice(b.intimacy.outcome, outcomes),
				};
			if (
				entry.flow === "未填" &&
				entry.mood === "未填" &&
				!entry.pain &&
				!entry.symptoms.length &&
				!entry.note &&
				!entry.intimacy
			)
				fail(400, "请填写至少一项日记内容。");
			if (b.id != null) {
				required(
					first(
						sql,
						"SELECT id FROM ps_diary WHERE id=? AND role=?",
						idOf(b),
						who,
					),
				);
				sql.exec(
					"UPDATE ps_diary SET day=?,entry=? WHERE id=?",
					day,
					JSON.stringify(entry),
					b.id,
				);
			} else
				sql.exec(
					"INSERT INTO ps_diary(role,day,entry) VALUES(?,?,?)",
					who,
					day,
					JSON.stringify(entry),
				);
			return;
		}
		default:
			fail(404, "没有此操作。");
	}
}
export async function handlePersonal({
	path,
	method,
	request,
	sql,
	storage,
	admin,
	json,
	input,
}) {
	const match = /^\/(shop|affinity|cycles)(?:\/([a-z-]+))?$/.exec(path);
	if (!match) return null;
	const [, section, action] = match;
	if (!admin && !(section === "shop" && !action && method === "GET"))
		fail(401, "请先以管理员身份登录。");
	if (!action && method === "GET") {
		const params = new URL(request.url).searchParams;
		const data =
			section === "shop"
				? shop(sql, params, admin)
				: section === "affinity"
					? storage.transactionSync(() => affinity(sql, params))
					: cycles(sql, params);
		return json(data);
	}
	if (method !== "POST" || !action) fail(405, "请求方式有误。");
	const b = await input(
		section === "shop" && action === "publish" ? photoBase64Limit + 8192 : 8192,
	);
	if (typeof b.token !== "string" || !/^[a-zA-Z0-9-]{16,80}$/.test(b.token))
		fail(400, "缺少有效的提交编号。");
	const fingerprint = await digest(`${path}\n${JSON.stringify(b)}`);
	storage.transactionSync(() => {
		const prior = first(
			sql,
			"SELECT digest FROM ps_requests WHERE token=?",
			b.token,
		);
		if (prior) {
			if (prior.digest !== fingerprint) fail(409, "此提交编号已用于其他内容。");
			return;
		}
		if (section === "shop") writeShop(sql, action, b);
		else if (section === "affinity") writeAffinity(sql, action, b);
		else writeCycles(sql, action, b);
		sql.exec(
			"INSERT INTO ps_requests(token,digest) VALUES(?,?)",
			b.token,
			fingerprint,
		);
	});
	return json({ ok: true });
}
