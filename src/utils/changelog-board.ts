import type { ChangelogActivity } from "./activity-feed";
import type { SidebarDecoration } from "./sidebar-decoration";

type Copy = { zh: string; en: string };
type Topic = Copy & {
	matches: RegExp;
	motif: SidebarDecoration;
	siteOnly?: boolean;
};

export const changeKinds: Record<
	"major" | "feature" | "polish" | "fix" | "content",
	Copy
> = {
	major: { zh: "重要更新", en: "Major update" },
	feature: { zh: "新功能", en: "Features" },
	polish: { zh: "优化", en: "Polish" },
	fix: { zh: "修复", en: "Fixes" },
	content: { zh: "内容", en: "Content" },
};
export type ChangeKind = keyof typeof changeKinds;

export interface BoardEntry {
	id: string;
	number: number;
	date: string;
	kind: ChangeKind;
	title: Copy;
	summary?: Copy;
	body: Copy;
	note?: Copy;
	original: Copy;
	linkedDates: string[];
	topics: Copy[];
	motif: SidebarDecoration;
}

// The first match is the subject of the card. Secondary matches can connect
// different parts of the site, e.g. the heart on both the timer and Our Story.
const topics: Topic[] = [
	{
		matches: /长图|段落分享/,
		zh: "长图分享",
		en: "Article images",
		motif: "paper-plane",
	},
	{
		matches: /恋爱纪实|留言信箱/,
		zh: "恋爱纪实",
		en: "Our Story",
		motif: "blossom",
	},
	{ matches: /留言信箱/, zh: "留言信箱", en: "Mailbox", motif: "paper-plane" },
	{ matches: /知校/, zh: "知校", en: "Zhixiao", motif: "paper-plane" },
	{
		matches: /驾照通/,
		zh: "驾照通",
		en: "C2 practice",
		motif: "sun-cloud",
	},
	{ matches: /恋爱计时/, zh: "恋爱计时", en: "Love timer", motif: "clock" },
	{ matches: /相册/, zh: "相册", en: "Album", motif: "sun-cloud" },
	{
		matches: /心动|爱心(?!底纹)/,
		zh: "心动",
		en: "Heart taps",
		motif: "blossom",
	},
	{
		matches: /白天以及夜晚|日夜海岸/,
		zh: "日夜场景",
		en: "Day and night",
		motif: "sun-cloud",
	},
	{ matches: /流星/, zh: "流星", en: "Meteors", motif: "constellation" },
	{
		matches: /长夜/,
		zh: "长夜的情书",
		en: "Love letter",
		motif: "paper-plane",
	},
	{
		matches: /密码|双重验证/,
		zh: "文章访问",
		en: "Post access",
		motif: "window",
	},
	{ matches: /童话/, zh: "童话", en: "Fairytale", motif: "sun-cloud" },
	{
		matches: /最近发生的事/,
		zh: "最近发生的事",
		en: "Activity",
		motif: "clock",
	},
	{ matches: /朋友圈/, zh: "朋友圈", en: "Moments", motif: "chat" },
	{
		matches: /收藏的GitHub项目/,
		zh: "GitHub 收藏",
		en: "GitHub picks",
		motif: "parcel",
	},
	{
		matches: /神器库|我的-工具|我自己制作的/,
		zh: "神器库",
		en: "Toolkit",
		motif: "parcel",
	},
	{ matches: /音乐/, zh: "音乐", en: "Music", motif: "orbit" },
	{ matches: /评论|留言/, zh: "评论与留言", en: "Comments", motif: "chat" },
	{
		matches: /果冻|悬停|动画效果|视差/,
		zh: "动效",
		en: "Motion",
		motif: "orbit",
	},
	{ matches: /欢迎词/, zh: "欢迎词", en: "Greetings", motif: "quote" },
	{
		matches: /图片|素材|壁纸|Image API/,
		zh: "图片",
		en: "Images",
		motif: "sun-cloud",
	},
	{ matches: /我的-小说/, zh: "书架", en: "Bookshelf", motif: "quote" },
	{
		matches: /关于我|我的-技能|足迹|我的-游戏|资料贴纸|生日/,
		zh: "关于我",
		en: "About me",
		motif: "blossom",
	},
	{ matches: /底部|风向标/, zh: "页脚", en: "Footer", motif: "paper-plane" },
	{
		matches: /访问体验|性能|流畅/,
		zh: "访问体验",
		en: "Browsing",
		motif: "orbit",
	},
	{
		matches: /^(?!.*(?:长图|段落分享)).*(?:文章|分享)/,
		zh: "文章",
		en: "Posts",
		motif: "quote",
		siteOnly: true,
	},
	{
		matches: /主页(?!下方)|整体页面|侧边|网站首页/,
		zh: "页面设计",
		en: "Design",
		motif: "window",
		siteOnly: true,
	},
	// Quoting an earlier log (e.g. the Fairytale announcement) isn't a change to the log.
	{
		matches: /更新日志(?![中里](?:提|说|写))/,
		zh: "更新日志",
		en: "Changelog",
		motif: "clock",
	},
	{
		matches: /浅谈我对感情的看法/,
		zh: "感情随笔",
		en: "Relationship essay",
		motif: "quote",
	},
];

// Only short headings live here. Dates, order, full text, links and the major
// flag belong to the published bilingual log. New rows work without a heading.
const headings: [string, string, string][] = [
	[
		"上架了知校",
		"知校 · 中国高校图鉴",
		"Zhixiao · Atlas of Chinese Universities",
	],
	[
		"让你动的是那条线",
		"让你动的是那条线啊...",
		"Only the line was supposed to move...",
	],
	[
		"弄丢的 14 个回车",
		"找回了 14 个回车",
		"Found those 14 missing paragraph breaks",
	],
	[
		"三个月前的今天",
		"更新日志也有更新日志了...？",
		"A changelog entry for the changelog...?",
	],
	["那两只猫", "恋爱纪实的白天和夜晚", "Day and night in Our Story"],
	[
		"相册的滑动体验",
		"看完回忆，回到刚刚翻到的地方",
		"Back to where you left off",
	],
	["切换回复对象", "还没写完的留言", "Hold that thought"],
	["随手练 10 题", "去海边，顺便练十道题", "Ten questions by the sea"],
	["答对自动切题", "答对了？下一题！", "Got it right? Next!"],
	["尴尬的问题", "知道密码，然后呢...？", "You know the password. Now what?"],
	["上传控件", "给恋爱纪实补上液态玻璃", "Glass controls for Our Story"],
	["上架驾照通", "驾照通 · C2 科目一", "C2 driving theory practice"],
	[
		"改为了粉色",
		"第四篇置顶也有流星了",
		"Shooting stars for the fourth pinned post",
	],
	["返回 Firefly", "小一点的「返回 Firefly」", "A smaller way back to Firefly"],
	["骑着扫帚", "花迹乘风 · Petalwake", "Petalwake"],
	["历史心动记录", "爱心依旧可以点", "The heart still counts"],
	["低估了自己", "六条似乎不太够...", "Six didn’t quite cover it..."],
	["氛围组", "我们请了个氛围组...", "Meet the cheering squad"],
	["保留了动图", "动图压缩完，依旧会动", "Keeping animated photos moving"],
	["取名为恋爱纪实", "从恋爱计时到恋爱纪实", "From a timer to Our Story"],
	["飘出来一堆爱心", "这一次，心动有了次数", "Every tap counts"],
	[
		"沉浸式相册",
		"相册和每一篇回忆的链接",
		"A photo viewer and links to memories",
	],
	[
		"用来开饭店",
		"压缩图片、做实验，还有...开饭店",
		"Compress photos, try physics, run a diner",
	],
	["分类筛选功能", "给收藏的项目分分类", "Browse GitHub picks by category"],
	["126 个项目", "工具更名为「神器库」", "Tools becomes the Toolkit"],
	["金色的流星", "一颗不太听话的流星", "One shooting star had other plans"],
	["我自己...", "我的技能，谁来评定？", "Who rated my skills?"],
	["单独拿了出来", "朋友圈搬到了顶栏", "Moments gets a spot of its own"],
	["流星划过", "划过情书的流星", "A shooting star over a love letter"],
	[
		"视频封面",
		"最近发生的事也有视频封面了",
		"Video previews in Recent activity",
	],
	["哲学家", "思想之间 · 哲学倾向测试", "Between Thoughts"],
	[
		"那个不久的未来",
		"嗯...现在就是那个不久的未来了",
		"Well... the near future is here",
	],
	["每日一言的上方", "最近发生的事，搬到了主页", "Recent activity comes home"],
	["文章简介", "点进文章也能看到简介了", "Introductions inside posts"],
	[
		"显示不全",
		"把恋爱计时完整地放回屏幕",
		"The whole timer, even on shorter screens",
	],
	["不均的裁切", "果冻的边边角角", "Smoothing the edges of Jelly"],
	["密码错误提示", "输错密码之后...", "After a wrong guess..."],
	["先遣测试", "情书的第二重验证", "A second step for the letter"],
	["性能开销", "再给童话减减负", "A lighter Fairytale"],
	["整体材质", "童话的玻璃更通透了", "Clearer glass in Fairytale"],
	["滑动卡顿", "在童话里滑得更顺了", "Smoother scrolling in Fairytale"],
	["后端加密验证", "给部分文章换了一把锁", "A new lock for protected posts"],
	["音乐悬浮窗", "音乐悬浮窗的开关", "A switch for the floating player"],
	["全新的 Github", "网站搬家了", "A new home for the site"],
	["没什么用", "没什么用，但是很好玩", "Pointless? Maybe. Fun? Absolutely."],
	["朋友圈功能新增", "朋友圈也可以评论了", "Comments in Moments"],
	["视效表现", "新主题，取名「童话」", "A theme called Fairytale"],
	["视觉错位", "会跟着鼠标动的童话", "Parallax in Fairytale"],
	["音乐悬浮球", "音乐悬浮球", "The floating music player"],
	["沉浸式播放", "全屏播放网站里的图片", "A fullscreen slideshow"],
	["我的-小说", "我看过的小说", "Books I’ve read"],
	["直接放置视频", "朋友圈可以放视频了", "Videos in Moments"],
	["匿名评论", "只给我看的评论", "Private comments"],
	["长图", "把文章变成一张长图", "Share a post as one long image"],
	["随鼠标方向", "会动的「果冻」", "Meet Jelly"],
	["Image API", "偶尔加载不出的图片", "Intermittent image errors"],
	["风向标", "页脚多了个风向标", "A windsock in the footer"],
	["时间轴的方式", "最近发生的事", "Recent activity"],
	["侧边组件", "侧边栏里的线条画", "Line art for the sidebar"],
	["为文章标签", "文章卡片也有了线条画", "Line art for post cards"],
	["我的-工具", "我的工具，放在这里了", "A home for my tools"],
	["趴趴玩偶", "趴在页脚的小家伙们", "Little companions in the footer"],
	["我自己制作的", "让其他小项目也跑快一点", "Speeding up my other projects"],
	["我的-足迹", "我去过的地方", "Places I’ve been"],
	["无需 GitHub", "留言不用登录了", "Leave a message without signing in"],
];

function plain(html: string): string {
	return html
		.replace(/<[^>]*>/g, "")
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"')
		.replaceAll("&#39;", "'")
		.replaceAll("&amp;", "&")
		.replace(/^(?:重要更新|Major update)\s*[:：]\s*/, "")
		.trim();
}

// Input is the allowlisted HTML produced by buildChangelogActivities. Keep
// nested lists together and never drop prose if a day changes format.
function rows(html: string): string[] {
	if (!/^<ul>.*<\/ul>$/s.test(html.trim())) return [html];
	const parts: string[] = [];
	let depth = 0;
	let start = 0;
	for (const tag of html.matchAll(/<\/?li>/g)) {
		if (tag[0] === "<li>") {
			if (depth++ === 0) start = tag.index + 4;
		} else if (--depth === 0) parts.push(html.slice(start, tag.index));
	}
	return parts.length ? parts : [html];
}

function kindOf(html: string, text: string, post: boolean): ChangeKind {
	if (html.includes('<mark class="theme-highlight">重要更新</mark>'))
		return "major";
	if (post) return "content";
	if (/修复|Bug|尴尬的问题|显示不全|已知问题/i.test(text)) return "fix";
	if (/优化|改善|缩小|补齐|暂时隐藏|更名|单独拿了出来|低估|删除/.test(text))
		return "polish";
	if (
		/新增大量|图片内容|素材|欢迎词|部分信息|部分内容|更新文字|更多玩过|标签页内容/.test(
			text,
		)
	)
		return "content";
	return /新增|增加|开放|重构|可以|上架|氛围组|现在会记录|保留|启用/.test(text)
		? "feature"
		: "polish";
}

function extraNote(text: string): Copy | undefined {
	// Public changes in 419bad7f and 976e8b6a, on the dates already in the log.
	if (text.includes("这个熟练程度"))
		return {
			zh: "对了，上面的分类可以同时选。比如只想看看前端开发和计算机系统，那就把这两个都点一下。",
			en: "By the way, you can pick more than one category. Want to see just frontend and systems? Tap both.",
		};
	if (text.includes("分类筛选功能"))
		return {
			zh: "之前一口气把收藏的项目全放了出来，页面似乎有些长...所以现在先显示一半。剩下的呢？往下翻，点一下「显示更多项目」就好。",
			en: "Listing every project at once made for quite a scroll... Now you get half of them first. The rest? Just tap “Show more projects” at the bottom.",
		};
}

function describe(
	body: Copy,
	introductions: ReadonlyMap<string, Copy>,
	date: string,
) {
	const text = plain(body.zh);
	const english = plain(body.en);
	const post = /^(更新了?(文章|随笔|指南)|发布)/.test(text)
		? body.zh.match(/<a href="(\/posts\/[^"]+)">(.*?)<\/a>/s)
		: null;
	const kind = kindOf(body.zh, text, !!post);
	// Matching the text as well as the release window keeps later posts about
	// the same features from accidentally inheriting a historical headline.
	const heading =
		date === "2027-01-02"
			? [
					["段落分享", "段落分享，划一句试试", "Share a passage"],
					[
						"拾页",
						"拾页 · 把排版存成模板",
						"Paperlight · Save a layout as a template",
					],
				].find(([phrase]) => text.includes(phrase))
			: date === "2027-01-01" && text.includes("朋友圈")
				? [
						"朋友圈",
						"朋友圈，文字和视频分开看",
						"Text and video filters in Moments",
					]
				: date === "2026-12-31" && text.includes("拾页")
					? [
							"拾页",
							"拾页 · 一屏能放多少字？",
							"Paperlight · How much fits on a page?",
						]
					: date === "2026-12-30" && text.includes("拾页")
						? [
								"拾页",
								"拾页 · 给自己的文章做分享图",
								"Paperlight · Share your own writing",
							]
						: date === "2026-12-28" && text.includes("全文长图")
							? [
									"全文长图",
									"长图字号，每次调 1px",
									"Article text in 1px steps",
								]
							: date === "2026-12-26" && text.includes("手机竖屏")
								? ["手机竖屏", "文章长图，一屏一张", "One screen at a time"]
								: date === "2026-12-20" && text.includes("我的-小说")
									? [
											"我的-小说",
											"书架上有 106 本书了",
											"106 books on the shelf",
										]
									: date <= "2026-12-13" &&
										headings.find(([phrase]) => text.includes(phrase));
	const title = post
		? {
				zh: plain(post[2]),
				en: plain(body.en.match(/<a [^>]+>(.*?)<\/a>/s)?.[1] ?? english),
			}
		: heading
			? { zh: heading[1], en: heading[2] }
			: { zh: text, en: english };
	const summary = post
		? introductions.get(post[1])
		: heading
			? { zh: text, en: english }
			: undefined;
	const subjects: (Copy & { motif: SidebarDecoration })[] = topics.filter(
		(topic) =>
			!(post && topic.siteOnly) && topic.matches.test(post ? title.zh : text),
	);
	if (post)
		subjects.unshift({ zh: "文章发布", en: "New posts", motif: "quote" });
	return {
		body,
		kind,
		title,
		summary,
		note: heading ? extraNote(text) : undefined,
		topics: subjects.length
			? subjects.map(({ zh, en }) => ({ zh, en }))
			: [{ zh: "网站", en: "Site" }],
		motif: subjects[0]?.motif ?? "blossom",
	};
}

export function buildBoardEntries(
	days: readonly ChangelogActivity[],
	introductions: ReadonlyMap<string, Copy> = new Map(),
): BoardEntry[] {
	const entries: BoardEntry[] = [];
	const datesByUrl = new Map(days.map((day) => [day.href, day.date]));
	for (const day of [...days].sort((a, b) => b.date.localeCompare(a.date))) {
		const zh = rows(day.html);
		const en = rows(day.htmlEn);
		if (zh.length !== en.length)
			throw new Error(`Mismatched changelog bullets for ${day.date}`);
		zh.forEach((html, i) => {
			entries.push({
				id: `${day.date}-${i + 1}`,
				number: 0,
				date: day.date,
				original: { zh: day.href, en: day.hrefEn },
				linkedDates: Array.from(html.matchAll(/href="([^"]+)"/g)).flatMap(
					([, href]) => datesByUrl.get(href) ?? [],
				),
				...describe({ zh: html, en: en[i] }, introductions, day.date),
			});
		});
	}
	for (const [i, entry] of entries.entries()) entry.number = entries.length - i;
	return entries;
}
