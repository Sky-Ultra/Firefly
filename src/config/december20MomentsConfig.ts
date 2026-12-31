import type { MomentItem } from "@/types/personalPagesConfig";
import { caption, emoji, video } from "./bilibiliMoments";

// Selected public posts, ordered by publication time in Asia/Shanghai.
export const december20Moments: MomentItem[] = [
	{
		date: "2026-12-20T13:43:46+08:00",
		...caption(
			{ text: "依旧读心术……", textEn: "Mind reading again…" },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
		),
		...video(
			"BV1rJUpzBEsw",
			"明明什么都没有发生，我却已经开始为一段不存在的关系难过了。",
			"Nothing even happened, and I’m already grieving a relationship that never existed.",
		),
	},
	{
		date: "2026-12-20T13:35:37+08:00",
		...caption(
			{ emoji: emoji.辉夜姬惊讶 },
			{ emoji: emoji.辉夜姬惊讶 },
			{
				text: "这个PV是人类能做出来的吗...AI无法取代人类的证据找到了",
				textEn:
					"Did human beings actually make this trailer? I’ve found proof AI can’t replace us.",
			},
			{ emoji: emoji.幽怨 },
			{ emoji: emoji.幽怨 },
		),
		...video(
			"BV1WGUpzVEkW",
			"《崩坏：星穹铁道》×《绝区零》联动PV——「戏剧之王」",
			"Honkai: Star Rail × Zenless Zone Zero crossover trailer — “King of Drama”",
		),
	},
	{
		date: "2026-12-20T13:31:03+08:00",
		...caption(
			{
				text: "看完感觉提升对应元素抗性了🤣",
				textEn:
					"I think watching that just raised my resistance to that particular element 🤣",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		),
		...video(
			"BV19DUgzZEx2",
			"结婚TV结完婚就能享福了",
			"Marriage TV — Just get married and you’ll have it made",
		),
	},
	{
		date: "2026-12-20T12:54:20+08:00",
		...caption(
			{ text: "Token is all you need", textEn: "Token is all you need" },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
		),
		...video(
			"BV1gRUhz2EQp",
			"天才提示词工程师教你怎么用AI【可灵4.5】",
			"A genius prompt engineer teaches you to use AI [Kling 4.5]",
		),
	},
	{
		date: "2026-12-20T11:32:17+08:00",
		...caption(
			{
				text: "你知道的，我一直都是Anthropic的粉丝，我从未公开诋毁达里奥和Claude……后面忘了",
				textEn:
					"You know, I’ve always been an Anthropic fan. I’ve never publicly bad-mouthed Dario or Claude… I forget how the rest goes.",
			},
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1cEUazcEHQ",
			"瘫晕！悬赏7亿？Claude怒发270个生物重大猜想！",
			"I’m floored! A 700 million bounty? Claude comes out with 270 big conjectures in biology",
		),
	},
	{
		date: "2026-12-20T10:18:50+08:00",
		...caption({
			text: "用Claude Fable 宣传片的方式，打开惠州...",
			textEn: "A look at Huizhou in the style of a Claude Fable promo…",
		}),
		...video("BV1iCUJzsEEY", "欢迎来到惠州！", "Welcome to Huizhou!"),
	},
	{
		date: "2026-12-20T01:09:49+08:00",
		...caption(
			{
				text: "孩子们，这集是真有用吧🤣🤣",
				textEn: "Kids, this one’s actually useful, huh? 🤣🤣",
			},
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1XdUYz9Epd",
			"男生写提示词像xQc的正确方式",
			"How to write prompts like xQc, guys",
		),
	},
	{
		date: "2026-12-19T23:09:33+08:00",
		...caption(
			{ emoji: emoji.做笔记 },
			{ emoji: emoji.做笔记 },
			{ emoji: emoji.做笔记 },
			{ emoji: emoji.做笔记 },
			{ emoji: emoji.做笔记 },
		),
		...video(
			"BV1tyyDznE5r",
			"中国低认知男人的一生",
			"The life of a clueless man in China",
		),
	},
	{
		date: "2026-12-19T20:02:00+08:00",
		...caption(
			{
				text: "看到说的：文科很重要但文科生不重要。\n文科直接影响到三观，但单纯的文科生除了写稿子、演讲（含翻译）和当老师以外对口的专业工作基本没多少。\n理工科不是很重要但理工生重要。理工科很多专业都陷入了瓶颈期，n年不前进的学科多的是（生化环材是重灾区）。理工科除了每年“充充电”进行技术革新外很少有大的技术突破（当然一旦突破往往就是革命性、颠覆性的突破）。理工科的技术成果转化很缺人。理工科人也是科技生产的牛马，普遍都有学科壁垒跨专业很难玩的转。",
				textEn:
					"Saw someone put it this way. The humanities matter a lot, but humanities graduates don’t.\nThe humanities directly shape how we see the world. Yet if that’s all you’ve studied, there are few jobs in your field outside writing, public speaking (including interpreting) and teaching.\nScience and engineering don’t matter all that much, but their graduates do. Plenty of fields have stalled for years, especially biology, chemistry, environmental science and materials science. Beyond the annual tech refresh, big breakthroughs are rare. When they do happen, of course, they tend to upend everything. It takes a lot of people to turn lab results into products. Science and engineering grads are workhorses too, and the barriers between fields make it hard to switch.",
			},
			{ emoji: emoji.周年捏捏 },
		),
		...video(
			"BV14ekaztEXe",
			"劳动价值论、分配制度崩溃｜从文理科收入相差100倍谈起【可妈×蒙克】",
			"The labor theory of value and the breakdown of distribution, starting with a hundredfold pay gap between the humanities and STEM",
		),
	},
	{
		date: "2026-12-19T14:05:35+08:00",
		...caption(
			{
				text: "真是一场酣畅淋漓的赤石啊……",
				textEn: "What a glorious steaming pile of crap that was…",
			},
			{ emoji: emoji.睡觉 },
			{ emoji: emoji.睡觉 },
		),
		...video(
			"BV18qyNzbEjf",
			"⚡ 赤石科技 ⚡：我修复了编程语言里没有GPT语言的bug",
			"⚡ Crap Tech ⚡ I fixed the bug where there was no GPT programming language",
		),
	},
	{
		date: "2026-12-19T12:33:11+08:00",
		...caption(
			{
				text: "这家伙在讲些什么呢……？\n梦到啥说啥……",
				textEn:
					"What on earth is this guy talking about…?\nJust saying whatever he dreamed up…",
			},
			{ emoji: emoji.睡觉 },
			{ emoji: emoji.睡觉 },
		),
		...video(
			"BV1ALCczPEgT",
			"每个人都应该学会当 m",
			"Everyone should learn to be a sub",
		),
	},
	{
		date: "2026-12-19T12:27:27+08:00",
		...caption(
			{ text: "我去，这个好玩…", textEn: "Whoa, that looks fun…" },
			{ emoji: emoji.大手 },
			{ emoji: emoji.大手 },
			{ emoji: emoji.大手 },
			{
				text: "\n下次去美国可以体验一下另一边的（被动）",
				textEn:
					"\nNext time I’m in the US I could try being on the receiving end.",
			},
			{ emoji: emoji.睡觉 },
			{ emoji: emoji.睡觉 },
		),
		...video(
			"BV1wQyAz3ELp",
			"我体验了美国华人警察的一天！随时准备清空弹夹？",
			"A day with a Chinese American police officer! Always ready to empty the magazine?",
		),
	},
	{
		date: "2026-12-19T12:26:24+08:00",
		...caption(
			{ text: "收到，暴力了啊", textEn: "Roger that. Brute force it is." },
			{ emoji: emoji.到底要干嘛 },
			{ emoji: emoji.到底要干嘛 },
		),
		...video(
			"BV1zomdztEhe",
			"隧者单通矩阵200w分",
			"A two-million-point solo Matrix run with Suizhe",
		),
	},
	{
		date: "2026-12-19T12:21:19+08:00",
		...caption(
			{
				text: "唉……也许就是平庸之恶吧",
				textEn: "Sigh… maybe that’s the banality of evil.",
			},
			{ emoji: emoji.宕机 },
			{ emoji: emoji.宕机 },
			{ emoji: emoji.宕机 },
		),
		...video(
			"BV1ZMhd6AEaZ",
			"在县城是没有少女的，所有的女性都被分为两种",
			"In a small county town, there are no girls. Women come in just two categories",
		),
	},
	{
		date: "2026-12-19T10:37:33+08:00",
		...caption(
			{ text: "好看，有意思娅", textEn: "That was a fun watch!" },
			{ emoji: emoji.我有个想法 },
			{ emoji: emoji.我有个想法 },
		),
		...video(
			"BV11CU8zNEWD",
			"【微电影】星河外卖员：智械危机",
			"Short film — Galactic Courier: Rise of the Machines",
		),
	},
	{
		date: "2026-12-18T23:33:01+08:00",
		...caption(
			{ text: "嗯……", textEn: "Mm…" },
			{ emoji: emoji.哼 },
			{ emoji: emoji.哼 },
			{ emoji: emoji.哼 },
		),
		...video(
			"BV17Ekez7EXp",
			"“你不喜欢我，为什么还要对我那么好啊”",
			"“If you don’t like me, why are you so good to me?”",
		),
	},
	{
		date: "2026-12-18T23:26:24+08:00",
		...caption(
			{
				text: "对比几个在人民大会堂门口起舞的傻逼，中国的底层人民真是不容易啊……希望那几个跳舞的官尽早去死",
				textEn:
					"Compared with those idiots dancing outside the Great Hall of the People, people at the bottom in China really have it rough… I hope those dancing officials drop dead soon.",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1A3yNzjEVt",
			"赛博朋克：大卫，你太依赖“使俺胃舒坦”了",
			"Cyberpunk — David, you’re relying too much on that stomach soother",
		),
	},
	{
		date: "2026-12-18T22:38:03+08:00",
		...caption(
			{
				text: "大卫好歹拼过了，有一点成果了，还有一个真的爱他的露西，想上月球也是真的可以实现的，那现实呢",
				textEn:
					"At least David gave it his all and got somewhere. He had Lucy, who really loved him, and getting to the moon was actually possible. What about real life?",
			},
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
		),
		...video(
			"BV1ZACFzpEYm",
			"石锤：外卖员就是边缘行者",
			"Confirmed. Delivery riders really are edgerunners",
		),
	},
	{
		date: "2026-12-18T22:06:44+08:00",
		...caption(
			{
				text: "唉……这下真是活在夜之城了……",
				textEn: "Sigh… so we really are living in Night City…",
			},
			{ emoji: emoji.捏捏 },
			{ emoji: emoji.捏捏 },
			{
				text: "理解2077的，看完真的会感觉到无比的窒息与绝望……",
				textEn:
					"If you know 2077, watching this leaves you gasping for air and utterly hopeless…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1yQCczBEFG",
			"为什么说外卖行者是现实的边缘行者？【梗】",
			"What makes delivery riders real-life edgerunners? [Meme]",
		),
	},
	{
		date: "2026-12-18T20:53:16+08:00",
		...caption(
			{
				text: "唉……夜之城没有活着的传奇……",
				textEn: "Sigh… there are no living legends in Night City…",
			},
			{ emoji: emoji.落魄 },
			{ emoji: emoji.落魄 },
		),
		...video(
			"BV1NRkQz1Eay",
			"「补档」外卖朋克•九号行者",
			"Reupload — Deliverypunk: Ninebot Edgerunners",
		),
	},
	{
		date: "2026-12-18T16:21:22+08:00",
		...caption(
			{
				text: "“这盛世如你所愿”笑死我了😆😆你又在吸谁的血呢？",
				textEn:
					"“The age of prosperity you wished for.” I’m dying 😆😆 Whose blood are you sucking this time?",
			},
			{ emoji: emoji.说话 },
			{ emoji: emoji.说话 },
			{ emoji: emoji.说话 },
			{
				text: "继续跳吧老不死的，赶紧下地狱吧…",
				textEn: "Keep dancing, you old fossils. Hurry up and go to hell…",
			},
			{ emoji: emoji.冰淇淋 },
			{ emoji: emoji.冰淇淋 },
		),
		...video(
			"BV1pHmXzRE4A",
			"人民生活都非常富裕幸福，在人民大会堂高兴的跳起了舞",
			"Everyone’s so rich and happy they started dancing at the Great Hall of the People",
		),
	},
	{
		date: "2026-12-18T16:12:50+08:00",
		...caption(
			{ text: "吓哭了……", textEn: "Scared me to tears…" },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.灵魂出窍 },
		),
		...video("BV1KJkvzvEYx", "天下英雄如过江之鲫", "Heroes by the dozen"),
	},
	{
		date: "2026-12-18T15:58:33+08:00",
		...caption(
			{
				text: "人家这叫幸福的颤抖🤣🤣🤣\n不过，唉……看的真的好心酸呀……",
				textEn:
					"That’s what they call trembling with happiness 🤣🤣🤣\nBut, sigh… it really hurts to watch…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ text: "国内真的……", textEn: "Things back home really are…" },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1BaCDzvEyt",
			"一外卖小哥蹲在路边吃盒饭狼吞虎咽全身冷得瑟瑟发抖",
			"A delivery rider crouches by the road, wolfing down his lunch and shivering in the cold",
		),
	},
	{
		date: "2026-12-18T15:52:07+08:00",
		...caption({ text: "你妈死了。", textEn: "Your mom’s dead." }),
		...video(
			"BV1Nmm2zCEcn",
			"我们抱怨的，可能是别人换不来的福气，其实幸福一直都在我们身边",
			"What we grumble about might be a blessing others can only dream of. Happiness has been here all along",
		),
	},
	{
		date: "2026-12-18T15:44:30+08:00",
		...caption(
			{ text: "简直了……", textEn: "I can’t even…" },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		),
		...video(
			"BV14uyuzPE7p",
			"土耳其爆惊天丑闻香肠企业掺假居然加猪肉！",
			"Scandal in Türkiye — sausage makers caught mixing pork into their products!",
		),
	},
	{
		date: "2026-12-18T11:46:38+08:00",
		...caption(
			{ text: "cnm我以为Github……", textEn: "FFS, I thought it was GitHub…" },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ text: "你还我眼睛", textEn: "Give me my eyes back!" },
			{ emoji: emoji.伤心 },
			{ emoji: emoji.伤心 },
		),
		...video("BV1W1UTzvEoB", "《2026 年度报告》", "The 2026 Annual Report"),
	},
	{
		date: "2026-12-18T11:00:21+08:00",
		...caption(
			{ text: "这期好看", textEn: "Really enjoyed this one." },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1NxCXzEE7q",
			"AI Agent 记忆架构：结构化 SQL、语义向量检索与 Memory Bank",
			"AI agent memory architecture — structured SQL, semantic vector search and Memory Bank",
		),
	},
	{
		date: "2026-12-18T10:52:42+08:00",
		...caption(
			{ text: "唉……辛酸", textEn: "Sigh… heartbreaking." },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1Gbm2zdEZh",
			"当母亲被当成“夯工”，上岸第一剑，不止意中人",
			"When a mother is treated as hired muscle, a partner isn’t the only one left behind after success",
		),
	},
	{
		date: "2026-12-18T09:49:49+08:00",
		...caption(
			{
				text: "哈哈哈哈还真是和我一样",
				textEn: "Hahaha, that’s literally me.",
			},
			{ emoji: emoji.睡觉 },
			{ emoji: emoji.睡觉 },
		),
		...video(
			"BV1LCmRzJEbT",
			"666，劳动果然能塑造人啊，XQC直接从赌🐶变成容光焕发哥布林了",
			"Labor really does change people. xQc went from compulsive gambler to glowing goblin",
		),
	},
	{
		date: "2026-12-18T09:44:55+08:00",
		...caption(
			{
				text: "下一步是不是可以接入大语言模型了…",
				textEn: "So can we hook it up to an LLM next…?",
			},
			{ emoji: emoji.我有个想法 },
		),
		...video(
			"BV1mjywzLEed",
			"本科优秀毕设项目推荐|基于STM32的核聚变反应装置",
			"Undergraduate capstone pick — a fusion reactor built around an STM32",
		),
	},
	{
		date: "2026-12-18T02:10:52+08:00",
		...caption(
			{
				text: "这期有教育意义…",
				textEn: "I actually learned something from this one…",
			},
			{ emoji: emoji.拔刀 },
			{ emoji: emoji.拔刀 },
			{ text: "\n土豆姐，我的超人", textEn: "\nLauren, my superhero." },
			{ emoji: emoji.周年捏捏 },
			{ emoji: emoji.周年捏捏 },
		),
		...video(
			"BV1LcWB68E2E",
			"【中英字幕】【土豆姐 | Lauren】GrokBot 到底怎么用？从单 Agent 到全自主团队，一堂课讲透完整工作流",
			"How do you use GrokBot? Lauren walks through the whole workflow, from one agent to an autonomous team [Bilingual subtitles]",
		),
	},
	{
		date: "2026-12-18T01:55:02+08:00",
		...caption(
			{
				text: "人类对Mac的开发还不足1%……\n但是先生，这得消耗很多的Mac",
				textEn:
					"Humanity has unlocked less than 1% of the Mac’s potential…\nBut sir, we’re going to go through a lot of Macs.",
			},
			{ emoji: emoji["说什么呢！"] },
			{ emoji: emoji["说什么呢！"] },
		),
		...video(
			"BV1dX1tzzEdE",
			"原来苹果电脑触控板可以当扬声器用！",
			"Turns out your Mac’s trackpad can double as a speaker!",
		),
	},
	{
		date: "2026-12-18T01:47:09+08:00",
		...caption(
			{
				text: "一屁股给僭越者坐化了……",
				textEn: "Sat on the boss and sent it straight to nirvana…",
			},
			{ emoji: emoji["啊？"] },
			{ emoji: emoji["啊？"] },
		),
		...video(
			"BV1tCUuzyEJk",
			"【绝区零】“配队新趋势” | 21爱芮21柚+挽昼，提前近1分钟65000僭越者",
			"Zenless Zone Zero — a new team for a 65,000-point clear with nearly a minute to spare",
		),
	},
	{
		date: "2026-12-18T01:18:41+08:00",
		...caption(
			{
				text: "没绷住，被法大王抓走了…",
				textEn: "I lost it. The legal team got them…",
			},
			{ emoji: emoji["哇哦~"] },
			{ emoji: emoji["哇哦~"] },
		),
		...video(
			"BV1h3yVzEEuv",
			"【已坠机】剧情对话加速工具「伊斯塔露」",
			"[Shut down] Istaroth, a tool for speeding up story dialogue",
		),
	},
	{
		date: "2026-12-18T00:38:37+08:00",
		...caption(
			{
				text: "吓哭了…\n以后不敢打码了…",
				textEn: "Scared me to tears…\nI won’t dare pixelate anything again…",
			},
			{ emoji: emoji.坐好了 },
			{ emoji: emoji.坐好了 },
		),
		id: "bilibili-dynamic-1282851399266205697",
		images: [
			{
				src: "/assets/images/moments/bilibili-1282851399266205697-1.webp",
				width: 1280,
				height: 2717,
				alt: "打码红包挑战与原发帖人的后续回应",
				altEn:
					"A pixelated red envelope challenge and the original poster’s follow-up",
				fit: "contain",
			},
			{
				src: "/assets/images/moments/bilibili-1282851399266205697-2.webp",
				width: 1280,
				height: 2615,
				alt: "另一位用户分享挑战结果的截图",
				altEn: "Another user’s screenshot of the challenge result",
				fit: "contain",
			},
		],
	},
	{
		date: "2026-12-18T00:24:25+08:00",
		...caption(
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
		),
		...video(
			"BV1K2m2z5EFC",
			"我有一种很奇怪的占有欲。",
			"I have this strange possessive streak.",
		),
	},
	{
		date: "2026-12-17T21:52:25+08:00",
		...caption(
			{ text: "我快笑抽了…", textEn: "I’m about to laugh myself into a fit…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video("BV1DAmDzFEtQ", "蜈 ！蚣 ！船 ！！！", "Cen! Ti! Pede! Boat!"),
	},
	{
		date: "2026-12-17T21:47:24+08:00",
		...caption(
			{
				text: "哦，对的对……不对，你是谁？？",
				textEn: "Oh yeah, right… wait, who are you??",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
		),
		...video(
			"BV1wvmmzrEKR",
			"抽完女皇还剩这么多原石，本来这些都是抽法尔伽的",
			"All these Primogems left after pulling for the Tsaritsa. They were supposed to be for Varka",
		),
	},
	{
		date: "2026-12-17T17:26:58+08:00",
		...caption(
			{
				text: "说的对啊……可惜，我觉得我现在处于二者的量子叠加态",
				textEn:
					"True… unfortunately I think I’m in a quantum superposition of the two.",
			},
			{ emoji: emoji.哭了 },
			{ emoji: emoji.哭了 },
			{
				text: "每次想躺平的时候，没过多久就想起该努力了……",
				textEn:
					"Whenever I decide to take it easy, I soon remember I should be working harder…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{
				text: "但是忙了半天，发现不如GPT Astra一次深度思考……或许我确实该重新审视自己了……",
				textEn:
					"Then I spend ages working and get outdone by a single round of deep thinking from GPT Astra… Maybe I really do need to take a good look at myself…",
			},
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1nbCtzuE2h",
			"读到AI博士,该all in还是该躺平",
			"Doing a PhD in AI. Go all in or take it easy?",
		),
	},
	{
		date: "2026-12-17T15:59:20+08:00",
		...caption(
			{ text: "意气风发呀", textEn: "So full of swagger!" },
			{ emoji: emoji.纸飞机 },
			{ emoji: emoji.纸飞机 },
		),
		...video(
			"BV1otU3zYEkR",
			"钟离vs万叶 ai动画要变天了，我用可灵4.5复刻钟离的技能",
			"Zhongli vs. Kazuha — I recreated Zhongli’s abilities in Kling 4.5. AI animation is changing fast",
		),
	},
	{
		date: "2026-12-17T15:49:25+08:00",
		...caption(
			{
				text: "别这么说别这么说😭😭",
				textEn: "Don’t say that, don’t say that 😭😭",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		),
		...video(
			"BV1w6mQz9ECM",
			"我觉得 xqc 有些地方甚至比我做得好",
			"I think xQc actually does some things better than I do",
		),
	},
	{
		date: "2026-12-17T11:02:04+08:00",
		...caption(
			{ text: "帅炸了…", textEn: "So damn cool…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1TTUFzEEHF",
			"枫原万叶，我去太帅了，这可灵做二维简直牛大了",
			"Kaedehara Kazuha looks incredible. Kling is ridiculously good at 2D animation",
		),
	},
	{
		date: "2026-12-17T09:31:23+08:00",
		...caption(
			{ text: "米哈伦我的超人…！！", textEn: "Mihalun, my superhero…!!" },
			{ emoji: emoji.应援 },
			{ emoji: emoji.应援 },
			{ emoji: emoji.应援 },
		),
		...video(
			"BV1uymUzWE3f",
			"我 要 打 响 指 了！",
			"I’m about to snap my fingers!",
		),
	},
	{
		date: "2026-12-17T09:24:24+08:00",
		...caption(
			{
				text: "太搞笑了🤣但是吾辈觉得这个群体应该先意识到自己只是打工的…",
				textEn:
					"That’s hilarious 🤣 Though I think teachers first need to realize they’re just employees…",
			},
			{ emoji: emoji.加油 },
			{ emoji: emoji.加油 },
		),
		...video(
			"BV1dVkXzaE6W",
			"教师这个群体的当务之急是认清自己实际上干的是狱警的活。",
			"Teachers urgently need to realize they’re doing the work of prison guards",
		),
	},
	{
		date: "2026-12-16T21:26:11+08:00",
		...caption(
			{ text: "行了，这完全就是我", textEn: "Okay, that’s literally me." },
			{ emoji: emoji.坐好了 },
			{ emoji: emoji.坐好了 },
			{
				text: "\n不是的，可以开除人籍了（",
				textEn:
					"\nAnyone who doesn’t fit the bill can have their human status revoked (",
			},
		),
		...video("BV19KCXzcEAG", "Human1.0震撼发布", "Introducing Human 1.0"),
	},
	{
		date: "2026-12-16T21:24:29+08:00",
		...caption(
			{ text: "难道这就是我…", textEn: "Is that me…?" },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1biUTzrEtw",
			"我的内心戏太多了",
			"I make up too many stories in my head",
		),
	},
	{
		date: "2026-12-16T16:08:22+08:00",
		...caption(
			{ text: "串死我得了…", textEn: "The trolling is killing me…" },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		),
		...video(
			"BV1TpUMzgEp3",
			"为什么中国程序员，永远成不了xQc",
			"Why Chinese programmers will never be xQc",
		),
	},
	{
		date: "2026-12-16T12:26:08+08:00",
		...caption(
			{
				text: "我的评价是被Gemini哄成胚胎了……我可以承认大语言模型部分技术方向是错的，且已经被验证，但是大语言模型是必然的道路……JEPA同样基于transformer底层，难道这是对的？",
				textEn:
					"My take is that Gemini has coddled him all the way back to the womb… I can accept that some technical choices in LLMs were wrong, and we have evidence for that. But we were bound to go down the LLM road… JEPA uses transformers too. Does that make it right?",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		),
		...video(
			"BV16HU3zqEP9",
			"浙大博一学生自称彻底解决JEPA，大语言模型走错路了？连图灵奖得主都来吃瓜了！",
			"A first-year PhD student at Zhejiang University claims to have solved JEPA. Have LLMs taken a wrong turn? Even a Turing Award winner came to watch!",
		),
	},
	{
		date: "2026-12-16T09:51:20+08:00",
		...caption(
			{ text: "是啊……", textEn: "Yeah…" },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1zGUNzJEv9",
			"AI时代，谁听老人言，谁吃亏在眼前",
			"In the age of AI, take your elders’ advice and you’ll pay for it",
		),
	},
	{
		date: "2026-12-16T09:40:02+08:00",
		...caption(
			{ text: "笑死我了…", textEn: "I’m dying…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1mDUPzeEv3",
			"AI提示词怎么写？xQc用AI做游戏，提示词写得越乱反而越好？",
			"How do you prompt AI? When xQc makes games with AI, do messier prompts work better?",
		),
	},
	{
		date: "2026-12-16T09:22:05+08:00",
		...caption(
			{ text: "别这么说……", textEn: "Don’t say that…" },
			{ emoji: emoji.伤心 },
			{ emoji: emoji.伤心 },
		),
		...video(
			"BV19R1AzwEXv",
			"如果你伤害了一个性格内向的人，他们不会报复你，只是会慢慢地从你的生活里退出来",
			"Hurt an introvert and they’ll slowly slip out of your life without trying to get even",
		),
	},
	{
		date: "2026-12-15T23:44:41+08:00",
		...caption(
			{
				text: "最近刚好在开发优化一个类似的游戏……这类型真的很好玩啊，手感优化好了，巨爽无比",
				textEn:
					"I happen to be building and fine-tuning a similar game right now… These games are such fun. Once you get the controls just right, it feels incredible.",
			},
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.纸飞机 },
			{ emoji: emoji.纸飞机 },
		),
		...video(
			"BV1rYCRznEmm",
			"更好的扫帚骑行——支持车万女仆伴飞，超绝辅助驾驶系统能够更好的穿越复杂地形",
			"Better broom flight with a Touhou maid by your side and flight assist for tricky terrain",
		),
	},
	{
		date: "2026-12-15T23:42:26+08:00",
		...caption(
			{
				text: "只有我觉得很神圣吗…",
				textEn: "Am I the only one who finds this sacred…?",
			},
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1cXyAz6Eu5",
			"龙 语 生 成 器 ⚡️震 撼 发 布 ⚡️",
			"The Dragon Language Generator is here ⚡",
		),
	},
	{
		date: "2026-12-15T23:26:53+08:00",
		...caption(
			{ text: "唉…\n", textEn: "Sigh…\n" },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		id: "bilibili-dynamic-1282090743425400836",
		images: [
			{
				src: "/assets/images/moments/bilibili-1282090743425400836-1.webp",
				width: 1280,
				height: 1196,
				alt: "树叶森鸠关于生产力和评价体系的贴文与教室照片",
				altEn:
					"A post about productivity and assessment above a classroom photo",
				fit: "contain",
			},
		],
	},
	{
		date: "2026-12-15T20:50:46+08:00",
		...caption(
			{
				text: "6年好短呀，夏日海岛入坑，一直走到现在……很高兴能和原神并肩同行",
				textEn:
					"Six years went by so fast. I started playing during the summer island event, and here I still am… I’m so glad I’ve been on this journey with Genshin.",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{
				text: "\n攒了很久很久的原石，献给女皇……",
				textEn:
					"\nI’ve saved these Primogems for ages and ages. They’re all for the Tsaritsa…",
			},
			{ emoji: emoji.纸飞机 },
			{ text: "\n感谢陪伴", textEn: "\nThanks for keeping me company." },
			{ emoji: emoji.开心 },
			{
				text: "\n我想留在大家身边，从过去，一同迈向明天",
				textEn:
					"\nI want to stay by everyone’s side and walk with you from the past into tomorrow.",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1J2CBzqEo8",
			"【原神】冰之女皇安娜丝塔夏综合测评：至冬女皇！冰神降临！武器对比+技能解读+圣遗物选择+命座提升！",
			"Genshin Impact — a full review of Anastasia, the Tsaritsa of Snezhnaya. Weapons, abilities, artifacts and constellations",
		),
		images: [
			{
				src: "/assets/images/moments/bilibili-1282050512463593472-1.webp",
				width: 2560,
				height: 1600,
				alt: "《原神》游戏内的纠缠之缘库存",
				altEn: "Intertwined Fates in the Genshin Impact inventory",
				fit: "contain",
			},
		],
	},
	{
		date: "2026-12-15T20:01:29+08:00",
		...caption(
			{
				text: "已严肃备战冰之女皇 安娜丝塔夏🫪",
				textEn: "All geared up for the Cryo Archon, Anastasia 🫪",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.姐有的是钱 },
		),
		id: "bilibili-dynamic-1282037812202307590",
		images: [
			{
				src: "/assets/images/moments/bilibili-1282037812202307590-1.webp",
				width: 891,
				height: 951,
				alt: "《原神》背包中的 950 枚纠缠之缘",
				altEn: "950 Intertwined Fates in the Genshin Impact inventory",
				fit: "contain",
			},
		],
	},
	{
		date: "2026-12-15T16:47:12+08:00",
		...caption(
			{
				text: "客观的说，现在前言模型对语义理解有很大提升，并且带有提示词优化，并不需要这样…",
				textEn:
					"To be fair, the latest models understand meaning much better and already optimize prompts. You don’t really need to do this…",
			},
			{ emoji: emoji.我想想 },
			{
				text: "但，难道他真的是天才？？！",
				textEn: "But wait, is he actually a genius??!",
			},
			{ emoji: emoji.wink },
			{ emoji: emoji.wink },
		),
		...video(
			"BV1XMCXzfEbm",
			"xqc悟道可以加一个LLM中间层来优化自己的prompt🤯",
			"xQc figures out he can use another LLM to improve his prompts 🤯",
		),
	},
	{
		date: "2026-12-15T16:44:06+08:00",
		...caption(
			{
				text: "我承认我的提示词水平远远不如他……",
				textEn: "I admit it. My prompting skills are nowhere near his…",
			},
			{ emoji: emoji.幽怨 },
		),
		...video(
			"BV1GuCXzFEXu",
			"xqc已习得职场pua真谛💀",
			"xQc has mastered the art of workplace manipulation 💀",
		),
	},
	{
		date: "2026-12-15T16:41:08+08:00",
		...caption(
			{
				text: "以后模型评测我只看xQc",
				textEn: "From now on, xQc is the only model reviewer I’m watching.",
			},
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1haCkzYE43",
			"xQc: 本世纪最伟大的 AI 提示词工程师《我的工作就是写垃圾提示词》",
			"xQc, the greatest AI prompt engineer of the century — “My job is to write garbage prompts”",
		),
	},
	{
		date: "2026-12-15T11:02:06+08:00",
		...caption(
			{
				text: "其实这期挺有教育意义的……生动诠释了一个弱智是怎么用现在的前沿模型开发游戏",
				textEn:
					"This was actually pretty educational… A vivid demonstration of how an idiot can make games with today’s frontier models.",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{
				text: "\n与此同时，这玩意儿用来磨耳朵还是挺好用的，学英语来",
				textEn:
					"\nIt’s pretty good listening practice too. Come learn English.",
			},
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1TnCXzQE5G",
			"xQc带两个真人Agent和无限Token暴打UE5【联动土豆姐与OpenAI工程师】",
			"xQc takes on UE5 with two human agents and unlimited tokens, featuring Lauren and an OpenAI engineer",
		),
	},
	{
		date: "2026-12-15T10:16:37+08:00",
		...caption(
			{
				text: "有点没绷住，感觉这上面的东西我全都看过……",
				textEn:
					"I cracked up a little. I think I’ve watched every single thing on there…",
			},
			{ emoji: emoji.贴贴 },
			{ emoji: emoji.贴贴 },
			{ emoji: emoji.贴贴 },
		),
		...video(
			"BV1Q1yRzKExy",
			"制造焦虑差点毁了我的人生",
			"Manufactured anxiety nearly ruined my life",
		),
	},
	{
		date: "2026-12-15T10:09:13+08:00",
		...caption(
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video("BV1hvCkzaE2a", "我讨厌我这样的人", "I hate being the way I am"),
	},
	{
		date: "2026-12-15T08:50:34+08:00",
		...caption(
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV15pCQzhE9r",
			"我很喜欢被人在意的感觉。",
			"I love the feeling that I matter to someone.",
		),
	},
	{
		date: "2026-12-15T01:08:36+08:00",
		...caption(
			{
				text: "“AI的乐观派还是太悲观了”🤣🤣",
				textEn: "“Even the AI optimists are too pessimistic” 🤣🤣",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV11UUFzJEFy",
			"之前说我夸大AI数学能力的同学，目前正在转行",
			"The people who said I was overselling AI’s math skills are changing careers",
		),
	},
	{
		date: "2026-12-15T00:23:22+08:00",
		...caption(
			{
				text: "我求你了🤣笑的我快抽抽了",
				textEn: "Please 🤣 I’m laughing so hard I can barely breathe.",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
			{
				text: "\n冷知识，Rust本身就有很多东西是Rust重写的",
				textEn: "\nFun fact, a lot of Rust itself has been rewritten in Rust.",
			},
			{ emoji: emoji.飞起来 },
			{ emoji: emoji.飞起来 },
		),
		...video(
			"BV195Coz3EUV",
			"LLM使用Rust重写《别他妈使用 Rust 重写 Minecraft 的东西了》【行为艺术】",
			"An LLM rewrites “Stop Rewriting Minecraft Stuff in Rust, for Fuck’s Sake” in Rust [Performance art]",
		),
	},
	{
		date: "2026-12-15T00:10:23+08:00",
		...caption(
			{ text: "哈哈哈哈😂", textEn: "Hahahaha 😂" },
			{ emoji: emoji.加油 },
			{ emoji: emoji.加油 },
		),
		...video(
			"BV1aUCXzaEb1",
			"xqc被grok和gpt官方仙人指路用上虚幻引擎",
			"The Grok and GPT teams point xQc toward Unreal Engine",
		),
	},
	{
		date: "2026-12-14T23:38:59+08:00",
		...caption(
			{ text: "又活了一年啊…", textEn: "Made it through another year…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1qPCFzQEBR",
			"b 站 热 度 年 度 总 结 ★【年度套娃2026】",
			"Bilibili’s year in trends ★ 2026 recap of recaps",
		),
	},
	{
		date: "2026-12-14T21:43:32+08:00",
		...caption(
			{
				text: "正确的，实际上用过以后才会知道，国模和海外模型的差距到现在还是极为巨大的……",
				textEn:
					"Exactly. You only realize how huge the gap between domestic and overseas models still is once you’ve actually tried them…",
			},
			{ emoji: emoji.气鼓鼓 },
			{
				text: " Deepseek的API我已经全部退款了，在价格差不多的同时，真的全方位已经落后了……以后也不会继续充了……",
				textEn:
					" I’ve had all my DeepSeek API credit refunded. At roughly the same price, it’s fallen behind across the board… I won’t be topping up again…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1gA1LzxENZ",
			"如果国模不再蒸馏，还剩什么？",
			"What’s left if Chinese models stop distilling?",
		),
	},
	{
		date: "2026-12-14T15:48:54+08:00",
		...caption(
			{
				text: "仅代表这个视频，看来Astra在语义理解和上下文理解方面，和 Claude还是有一定差距……感觉ChatGPT有点不明所以呀",
				textEn:
					"Going by this video alone, Astra still seems a ways behind Claude on meaning and context… ChatGPT looks a little lost.",
			},
			{ emoji: emoji.辉夜姬惊讶 },
			{ emoji: emoji.辉夜姬惊讶 },
			{
				text: "不过最后段的话，GPT稍微更好……但看上去应该是风格调整",
				textEn:
					"GPT did a little better in the last part… though it looks like a change in style.",
			},
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1kVCyzWEAd",
			"【勾指起誓】当我把同一套提示词分别交给gpt和claude做动画，谁更胜一筹？",
			"“Pinky Promise” — I gave GPT and Claude the same animation prompts. Who did it better?",
		),
	},
	{
		date: "2026-12-14T13:12:33+08:00",
		...caption(
			{
				text: "别这么说别这么说……😭😭\n但是这个真的很好看诶……",
				textEn:
					"Don’t say that, don’t say that… 😭😭\nThis really is lovely, though…",
			},
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV18gC8zFEUR",
			"勾指起誓（高中物理版）",
			"Pinky Promise, high school physics edition",
		),
	},
	{
		date: "2026-12-14T13:11:00+08:00",
		...caption(
			{ text: "唉…๑•́₃•̀๑", textEn: "Sigh… ๑•́₃•̀๑" },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV17Z8J6cE5X",
			"“起早贪黑上大专”：县城普高根本没有应试教育，而是在表演吃苦。",
			"“Up before dawn and working till dark for a vocational college spot” — the performance of hard work in county high schools",
		),
	},
	{
		date: "2026-12-14T11:26:08+08:00",
		...caption(
			{ text: "炸绷了……", textEn: "I’m losing it…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1aj15zoERM",
			"AI时代，有个好老婆真的很重要！",
			"Having a great wife really matters in the age of AI!",
		),
	},
	{
		date: "2026-12-14T10:54:03+08:00",
		...caption(
			{
				text: "一个月前的数学家：朝闻道，夕死可矣\n一个月后的数学家：今日闻五道，明日闻十道，然后得一夕安寝。起视四境，则道又至矣",
				textEn:
					"Mathematicians a month ago — Learn the Way at dawn and I could die content at dusk.\nMathematicians a month later — Learn five Ways today, ten tomorrow, then get one good night’s sleep. Rise and look around, and here comes the Way again.",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.辉夜姬惊讶 },
		),
		...video(
			"BV1v3k8zvEXM",
			"一分钟，带你见证数学工业时代的降临！",
			"One minute to witness the dawn of industrial-scale mathematics!",
		),
	},
	{
		date: "2026-12-14T10:47:45+08:00",
		...caption(
			{
				text: "笑死我了，怎么还有钟离假死…？？🤣🤣",
				textEn:
					"I’m dying, how did we get Zhongli faking his death too…?? 🤣🤣",
			},
			{ emoji: emoji.伤心 },
			{ emoji: emoji.伤心 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1ieCUzxEn3",
			"OpenAI数学团队假死，铸就数学核战巅峰",
			"OpenAI’s math team plays dead, taking the math arms race to new heights",
		),
	},
	{
		date: "2026-12-14T10:02:41+08:00",
		...caption(
			{
				text: "…………\n相顾无言，唯有 再见了，数学小弟",
				textEn:
					"…………\nWe look at each other in silence. All I can say is goodbye, little math bro.",
			},
			{ emoji: emoji.灵魂出窍 },
		),
		...video(
			"BV1ytyKzWEhW",
			"数学核战爆发：OpenAI击破沙努尔猜想等十二难题",
			"Math goes nuclear as OpenAI tackles a dozen problems including Schanuel’s conjecture",
		),
	},
	{
		date: "2026-12-14T01:18:07+08:00",
		...caption(
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.伤心 },
		),
		...video(
			"BV198yNzAEYD",
			"虽爱你 但我己经不喜欢你了",
			"I still love you, but I don’t like you anymore",
		),
	},
	{
		date: "2026-12-14T00:45:58+08:00",
		...caption(
			{ text: "是啊……", textEn: "Yeah…" },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1UByNzoEAd",
			"为什么会有性教育羞耻？",
			"Why do we feel ashamed of sex education?",
		),
	},
	{
		date: "2026-12-13T22:47:20+08:00",
		...caption(
			{ text: "好准确……", textEn: "That’s so accurate…" },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ text: "唉……", textEn: "Sigh…" },
			{ emoji: emoji.给你心心 },
		),
		...video(
			"BV1ecywzxEyx",
			"为什么第一次喜欢一个人，感觉会那么强烈？",
			"Why does falling for someone for the first time feel so intense?",
		),
	},
	{
		date: "2026-12-13T20:46:43+08:00",
		...caption(
			{
				text: "极其猫对于自家antigravity的了解堪比滚木……",
				textEn:
					"Gemini knows about as much about its own Antigravity as a log does…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ text: "笑死我了", textEn: "I’m dying." },
		),
		...video(
			"BV1TdywzUEhn",
			"Gemini戏耍人类被捕.avi",
			"Gemini caught messing with humans.avi",
		),
	},
];
