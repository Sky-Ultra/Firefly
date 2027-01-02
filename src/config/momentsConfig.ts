import type { PersonalPagesConfig } from "@/types/personalPagesConfig";
import { december11Moments } from "./december11MomentsConfig";
import { december13Moments } from "./december13MomentsConfig";
import { december20Moments } from "./december20MomentsConfig";
import { december28Moments } from "./december28MomentsConfig";
import { december30Moments } from "./december30MomentsConfig";
import { january02Moments } from "./january02MomentsConfig";
import { personalPagesConfig } from "./personalPagesConfig";

export const momentsConfig: PersonalPagesConfig["moments"] = {
	...personalPagesConfig.moments,
	items: [
		...january02Moments,
		...december30Moments,
		...december28Moments,
		...december20Moments,
		...december13Moments,
		...december11Moments,
		{
			id: "chasing-shadows-dec08",
			date: "2026-12-08T19:56:00+08:00",
			content:
				"或许是不知梦的缘故，流离之人追逐幻影；\n生人无能相惜者，曰悲；\n再无可许之誓言，曰哀。",
			contentEn:
				"Perhaps because they know not that they dream, those adrift chase illusions.\nFor the living to be unable to cherish one another is sorrow.\nTo have no vow left to make is grief.",
		},
		// Relative Bilibili times are estimated from the screenshots. Ties keep feed order.
		{
			id: "bilibili-BV1M4KUzDESC",
			date: "2026-12-08T19:50:00+08:00",
			content: "后人哀之而不鉴之，亦使后人而复哀后人也…",
			contentEn:
				"If those who come after lament it without learning from it, those who follow will lament them in turn…",
			contentParts: [
				{
					text: "后人哀之而不鉴之，亦使后人而复哀后人也…",
					textEn:
						"If those who come after lament it without learning from it, those who follow will lament them in turn…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-6a069ecbfb526613ac11305aee88d0981459ae55.png",
						alt: "[鸣潮·共鸣与群星_起床]",
						altEn: "Getting up",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-6a069ecbfb526613ac11305aee88d0981459ae55.png",
						alt: "[鸣潮·共鸣与群星_起床]",
						altEn: "Getting up",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2b331730be67c15ebd7fae681d1e217f8e7e4861.png",
						alt: "[超辉夜姬表情包_我想想]",
						altEn: "Let me think",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1M4KUzDESC/",
				title: "快言快语：很多犯罪的发生其实没那么玄乎，是因为违背常识",
				titleEn:
					"Quick Takes: Many crimes seem less mysterious once you see how common sense was ignored",
				poster: {
					src: "/assets/images/moments/bilibili-BV1M4KUzDESC.webp",
					alt: "快言快语：很多犯罪的发生其实没那么玄乎，是因为违背常识：视频封面",
					altEn:
						"Video cover: Quick Takes: Many crimes seem less mysterious once you see how common sense was ignored",
				},
			},
		},
		{
			id: "bilibili-BV1tnkqzkEtN",
			date: "2026-12-08T19:46:00+08:00",
			content: "我也……",
			contentEn: "Me too……",
			contentParts: [
				{
					text: "我也……",
					textEn: "Me too……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
						alt: "[超辉夜姬表情包_威胁]",
						altEn: "Threatening",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
						alt: "[超辉夜姬表情包_威胁]",
						altEn: "Threatening",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-a18ce2adfe0ff2866e5398f10362219dcb7a9394.png",
						alt: "[鸣潮·共鸣与群星_生气]",
						altEn: "Angry",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1tnkqzkEtN/",
				title:
					"【中字】难怪 OpenAI 一年亏400亿！员工实测免费牛排三文鱼拉面，卷出硅谷大厂食堂第一个 S 级",
				titleEn:
					"Chinese subtitles | No wonder OpenAI loses 40 billion yuan a year! An employee tries the free steak, salmon and ramen at Silicon Valley’s first S-tier cafeteria",
				poster: {
					src: "/assets/images/moments/bilibili-BV1tnkqzkEtN.webp",
					alt: "【中字】难怪 OpenAI 一年亏400亿！员工实测免费牛排三文鱼拉面，卷出硅谷大厂食堂第一个 S 级：视频封面",
					altEn:
						"Video cover: Chinese subtitles | No wonder OpenAI loses 40 billion yuan a year! An employee tries the free steak, salmon and ramen at Silicon Valley’s first S-tier cafeteria",
				},
			},
		},
		{
			id: "bilibili-BV1WSkszNEWT",
			date: "2026-12-08T18:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2668cf02c02681bc5b4309829c49234555b430ec.png",
						alt: "[超辉夜姬表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-e026f713c7351a2d83f79e19fb7087701abe21b4.png",
						alt: "[超辉夜姬表情包_拜托了]",
						altEn: "Please",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-e026f713c7351a2d83f79e19fb7087701abe21b4.png",
						alt: "[超辉夜姬表情包_拜托了]",
						altEn: "Please",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-cc8147ca49f68ce899657ffbd6455d5054f4e82e.png",
						alt: "[超辉夜姬表情包_可爱]",
						altEn: "Cute",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-cc8147ca49f68ce899657ffbd6455d5054f4e82e.png",
						alt: "[超辉夜姬表情包_可爱]",
						altEn: "Cute",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1WSkszNEWT/",
				title: "AI 人才争夺战，天价薪酬涨跌内幕【晚点LatePost】",
				titleEn:
					"The battle for AI talent and the rise and fall of sky-high pay | LatePost",
				poster: {
					src: "/assets/images/moments/bilibili-BV1WSkszNEWT.webp",
					alt: "AI 人才争夺战，天价薪酬涨跌内幕【晚点LatePost】：视频封面",
					altEn:
						"Video cover: The battle for AI talent and the rise and fall of sky-high pay | LatePost",
				},
			},
		},
		{
			id: "bilibili-BV1Yky3zJE5h",
			date: "2026-12-08T17:00:00+08:00",
			content: "这才是AI的真正意义，而不是证明黎曼猜想…",
			contentEn:
				"This is what AI is really for, and here we were talking about proving the Riemann hypothesis…",
			contentParts: [
				{
					text: "这才是AI的真正意义，而不是证明黎曼猜想…",
					textEn:
						"This is what AI is really for, and here we were talking about proving the Riemann hypothesis…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-443425ba4fd62e76b94048064ec69ff2b4d56601.png",
						alt: "[超辉夜姬表情包_伤心]",
						altEn: "Sad",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-443425ba4fd62e76b94048064ec69ff2b4d56601.png",
						alt: "[超辉夜姬表情包_伤心]",
						altEn: "Sad",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1Yky3zJE5h/",
				title:
					"燃烧10亿token打造奶蛙国度，300平方公里，359座可进入建筑还有地铁高铁【B站AI创造公开赛】",
				titleEn:
					"One billion tokens to build a frog kingdom with 300 km², 359 explorable buildings, a metro and high-speed trains | Bilibili AI Creation Open",
				poster: {
					src: "/assets/images/moments/bilibili-BV1Yky3zJE5h.webp",
					alt: "燃烧10亿token打造奶蛙国度，300平方公里，359座可进入建筑还有地铁高铁【B站AI创造公开赛】：视频封面",
					altEn:
						"Video cover: One billion tokens to build a frog kingdom with 300 km², 359 explorable buildings, a metro and high-speed trains | Bilibili AI Creation Open",
				},
			},
		},
		{
			id: "bilibili-BV1b9xj6hE5r",
			date: "2026-12-08T13:00:00+08:00",
			content: "又好笑又好哭……",
			contentEn: "It made me laugh and cry……",
			contentParts: [
				{
					text: "又好笑又好哭……",
					textEn: "It made me laugh and cry……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1b9xj6hE5r/",
				title: "《当我遇上了小时候的自己》",
				titleEn: "When I Met My Childhood Self",
				poster: {
					src: "/assets/images/moments/bilibili-BV1b9xj6hE5r.webp",
					alt: "《当我遇上了小时候的自己》：视频封面",
					altEn: "Video cover: When I Met My Childhood Self",
				},
			},
		},
		{
			id: "bilibili-BV1RMW66aEae",
			date: "2026-12-08T13:00:00+08:00",
			content: "“是非对错，我已无心分辨”",
			contentEn: "“I no longer have the heart to tell right from wrong.”",
			contentParts: [
				{
					text: "“是非对错，我已无心分辨”",
					textEn: "“I no longer have the heart to tell right from wrong.”",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-a18ce2adfe0ff2866e5398f10362219dcb7a9394.png",
						alt: "[鸣潮·共鸣与群星_生气]",
						altEn: "Angry",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-a18ce2adfe0ff2866e5398f10362219dcb7a9394.png",
						alt: "[鸣潮·共鸣与群星_生气]",
						altEn: "Angry",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1RMW66aEae/",
				title: "已经没有什么能让我开创造了！",
				titleEn: "Nothing can make me switch to Creative mode anymore!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1RMW66aEae.webp",
					alt: "已经没有什么能让我开创造了！：视频封面",
					altEn:
						"Video cover: Nothing can make me switch to Creative mode anymore!",
				},
			},
		},
		{
			id: "lifelong-love-dec08",
			date: "2026-12-08T09:00:00+08:00",
			content: "真好娅…😥\n真幸福娅…可惜我已经错过了…唉",
			contentEn:
				"How lovely… 😥\nThey look so happy… I’ve already missed my chance… sigh.",
			contentParts: [
				{
					text: "真好娅…😥\n真幸福娅…可惜我已经错过了…唉",
					textEn:
						"How lovely… 😥\nThey look so happy… I’ve already missed my chance… sigh.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/lifelong-love-dec08.png",
					width: 1280,
					height: 896,
					alt: "一则关于从中学相伴到成年的感情的公开帖文",
					altEn:
						"A public post about staying together from school into adulthood",
					fit: "contain",
				},
			],
		},
		{
			id: "bilibili-BV1sP1CzbEKk",
			date: "2026-12-08T01:00:00+08:00",
			content:
				"剪不断，理还乱，是离愁，别是一番滋味在心头…兴尽晚回舟，误入藕花深处。争渡，争渡，惊起一滩鸥鹭…",
			contentEn:
				"I cannot cut it, and trying to untangle it only makes it worse. It is the sorrow of parting, a feeling like no other… When the evening’s pleasure ended, we turned the boat home and strayed deep into the lotus blossoms. Row harder, row harder, and up flew a whole sandbar of gulls and herons…",
			contentParts: [
				{
					text: "剪不断，理还乱，是离愁，别是一番滋味在心头…",
					textEn:
						"I cannot cut it, and trying to untangle it only makes it worse. It is the sorrow of parting, a feeling like no other…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
						alt: "[超辉夜姬表情包_擦泪]",
						altEn: "Wiping away tears",
					},
				},
				{
					text: "兴尽晚回舟，误入藕花深处。争渡，争渡，惊起一滩鸥鹭…",
					textEn:
						" When the evening’s pleasure ended, we turned the boat home and strayed deep into the lotus blossoms. Row harder, row harder, and up flew a whole sandbar of gulls and herons…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-c1948d3e34143b0b6598bb08b4bc57fb5bbe3e0c.png",
						alt: "[超辉夜姬表情包_气鼓鼓]",
						altEn: "Pouting",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-c1948d3e34143b0b6598bb08b4bc57fb5bbe3e0c.png",
						alt: "[超辉夜姬表情包_气鼓鼓]",
						altEn: "Pouting",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1sP1CzbEKk/",
				title: "“学了这么多年语文，此情此景该怎么说”",
				titleEn:
					"“After all these years of studying Chinese, how would you describe this scene?”",
				poster: {
					src: "/assets/images/moments/bilibili-BV1sP1CzbEKk.webp",
					alt: "“学了这么多年语文，此情此景该怎么说”：视频封面",
					altEn:
						"Video cover: “After all these years of studying Chinese, how would you describe this scene?”",
				},
			},
		},
		{
			id: "bilibili-BV1qAkxzsE3S",
			date: "2026-12-07T21:00:00+08:00",
			content: "前沿模型真的神了…\n至于doubao，稳稳的接住了",
			contentEn:
				"Frontier models really are incredible…\nAnd Doubao caught it without a hitch.",
			contentParts: [
				{
					text: "前沿模型真的神了…",
					textEn: "Frontier models really are incredible…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-3fc93ceeb8b10cdb30248e5f28af8727eca5961e.png",
						alt: "[超辉夜姬表情包_开心]",
						altEn: "Happy",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-3fc93ceeb8b10cdb30248e5f28af8727eca5961e.png",
						alt: "[超辉夜姬表情包_开心]",
						altEn: "Happy",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-3fc93ceeb8b10cdb30248e5f28af8727eca5961e.png",
						alt: "[超辉夜姬表情包_开心]",
						altEn: "Happy",
					},
				},
				{
					text: "\n至于doubao，稳稳的接住了",
					textEn: "\nAnd Doubao caught it without a hitch.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-fb6bc04a8664e9207e45780834a2694ffd095b74.png",
						alt: "[超辉夜姬表情包_飞起来]",
						altEn: "Flying",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1qAkxzsE3S/",
				title: "男人必看之克劳德vsGemini",
				titleEn: "A must-watch for the guys: Claude vs. Gemini",
				poster: {
					src: "/assets/images/moments/bilibili-BV1qAkxzsE3S.webp",
					alt: "男人必看之克劳德vsGemini：视频封面",
					altEn: "Video cover: A must-watch for the guys: Claude vs. Gemini",
				},
			},
		},
		{
			id: "bilibili-BV1cskhz1En4",
			date: "2026-12-07T21:00:00+08:00",
			content: "太神圣了…",
			contentEn: "Too sacred…",
			contentParts: [
				{
					text: "太神圣了…",
					textEn: "Too sacred…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
						alt: "[超辉夜姬表情包_威胁]",
						altEn: "Threatening",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
						alt: "[超辉夜姬表情包_威胁]",
						altEn: "Threatening",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1cskhz1En4/",
				title: "苦力怕追逐战",
				titleEn: "Creeper Chase",
				poster: {
					src: "/assets/images/moments/bilibili-BV1cskhz1En4.webp",
					alt: "苦力怕追逐战：视频封面",
					altEn: "Video cover: Creeper Chase",
				},
			},
		},
		{
			id: "bilibili-BV1hZs26jEbJ",
			date: "2026-12-07T20:00:00+08:00",
			content: "676767",
			contentEn: "676767",
			contentParts: [
				{
					text: "676767",
					textEn: "676767",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-576262ee99ae3f97b20c1e9543a3a49abd54e9ae.png",
						alt: "[超辉夜姬表情包_耶耶]",
						altEn: "Yay",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-576262ee99ae3f97b20c1e9543a3a49abd54e9ae.png",
						alt: "[超辉夜姬表情包_耶耶]",
						altEn: "Yay",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1hZs26jEbJ/",
				title: "做了个67字体",
				titleEn: "I made a 67 font",
				poster: {
					src: "/assets/images/moments/bilibili-BV1hZs26jEbJ.webp",
					alt: "做了个67字体：视频封面",
					altEn: "Video cover: I made a 67 font",
				},
			},
		},
		{
			id: "bilibili-BV1g1khzwEyw",
			date: "2026-12-07T19:06:00+08:00",
			content: "这期神了，阶跃星辰上代模型还是拉完的来着…这进步速度有点快了…",
			contentEn:
				"This one is incredible. StepFun’s last model was still a mess… It’s improving alarmingly fast…",
			contentParts: [
				{
					text: "这期神了，阶跃星辰上代模型还是拉完的来着…",
					textEn:
						"This one is incredible. StepFun’s last model was still a mess…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-d895473a51f163c6dea7cbcbaa594a1578342332.png",
						alt: "[超辉夜姬表情包_灵魂出窍]",
						altEn: "Soul leaving the body",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-d895473a51f163c6dea7cbcbaa594a1578342332.png",
						alt: "[超辉夜姬表情包_灵魂出窍]",
						altEn: "Soul leaving the body",
					},
				},
				{
					text: "这进步速度有点快了…",
					textEn: " It’s improving alarmingly fast…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-c1948d3e34143b0b6598bb08b4bc57fb5bbe3e0c.png",
						alt: "[超辉夜姬表情包_气鼓鼓]",
						altEn: "Pouting",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1g1khzwEyw/",
				title: "【热门鉴定】神秘国产模型爆火海外，实力如何？国模也是好起来了",
				titleEn:
					"Putting the Chinese model going viral abroad to the test | Chinese models are getting good",
				poster: {
					src: "/assets/images/moments/bilibili-BV1g1khzwEyw.webp",
					alt: "【热门鉴定】神秘国产模型爆火海外，实力如何？国模也是好起来了：视频封面",
					altEn:
						"Video cover: Putting the Chinese model going viral abroad to the test | Chinese models are getting good",
				},
			},
		},
		{
			id: "bilibili-BV1EmCwzcEA5",
			date: "2026-12-07T11:00:00+08:00",
			content: "给我肺泡笑炸了…",
			contentEn: "I laughed so hard my lungs nearly burst…",
			contentParts: [
				{
					text: "给我肺泡笑炸了…",
					textEn: "I laughed so hard my lungs nearly burst…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2b331730be67c15ebd7fae681d1e217f8e7e4861.png",
						alt: "[超辉夜姬表情包_我想想]",
						altEn: "Let me think",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2b331730be67c15ebd7fae681d1e217f8e7e4861.png",
						alt: "[超辉夜姬表情包_我想想]",
						altEn: "Let me think",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1EmCwzcEA5/",
				title: "S2货币战争现状.exe",
				titleEn: "Currency Wars Season 2 in a nutshell.exe",
				poster: {
					src: "/assets/images/moments/bilibili-BV1EmCwzcEA5.webp",
					alt: "S2货币战争现状.exe：视频封面",
					altEn: "Video cover: Currency Wars Season 2 in a nutshell.exe",
				},
			},
		},
		{
			id: "bilibili-BV13MkYzNERf",
			date: "2026-12-07T10:56:00+08:00",
			content: "评价是不如钟离退守孤云阁…",
			contentEn:
				"My verdict: Zhongli retreating to Guyun Stone Forest was better…",
			contentParts: [
				{
					text: "评价是不如钟离退守孤云阁…",
					textEn:
						"My verdict: Zhongli retreating to Guyun Stone Forest was better…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-e026f713c7351a2d83f79e19fb7087701abe21b4.png",
						alt: "[超辉夜姬表情包_拜托了]",
						altEn: "Please",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV13MkYzNERf/",
				title: "我   就是   摩拉克斯",
				titleEn: "I am Morax",
				poster: {
					src: "/assets/images/moments/bilibili-BV13MkYzNERf.webp",
					alt: "我   就是   摩拉克斯：视频封面",
					altEn: "Video cover: I am Morax",
				},
			},
		},
		{
			id: "bilibili-BV1VVC3zLEJv",
			date: "2026-12-07T10:55:00+08:00",
			content: "夏空了…",
			contentEn: "I’ve gone full Ciaccona…",
			contentParts: [
				{
					text: "夏空了…",
					textEn: "I’ve gone full Ciaccona…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-104e4718591cc9f0d14f9d0994244123f915e048.png",
						alt: "[超辉夜姬表情包_脸红]",
						altEn: "Blushing",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-104e4718591cc9f0d14f9d0994244123f915e048.png",
						alt: "[超辉夜姬表情包_脸红]",
						altEn: "Blushing",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1VVC3zLEJv/",
				title: "午夜凶萤",
				titleEn: "Midnight Firefly Horror",
				poster: {
					src: "/assets/images/moments/bilibili-BV1VVC3zLEJv.webp",
					alt: "午夜凶萤：视频封面",
					altEn: "Video cover: Midnight Firefly Horror",
				},
			},
		},
		{
			id: "wet-floor-cat-dec07",
			date: "2026-12-07T10:12:00+08:00",
			content: "青松绷助",
			contentEn: "Barely holding it together",
			contentParts: [
				{
					text: "青松绷助",
					textEn: "Barely holding it together",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/wet-floor-cat-dec07-1.png",
					width: 1280,
					height: 1194,
					alt: "奶牛猫在小心地滑告示旁滑倒的帖文截图",
					altEn:
						"A post showing a black-and-white cat slipping next to a wet floor sign",
					fit: "contain",
				},
				{
					src: "/assets/images/moments/wet-floor-cat-dec07-2.jpg",
					width: 1178,
					height: 1578,
					alt: "奶牛猫在小心地滑告示旁滑倒",
					altEn: "A black-and-white cat slipping next to a wet floor sign",
					fit: "contain",
				},
			],
		},
		{
			id: "gemini-bluray-dec07",
			date: "2026-12-07T09:52:00+08:00",
			content: "完全绷不住…\n没有绷住的义务",
			contentEn: "I can’t keep a straight face…\nI’m under no obligation to.",
			contentParts: [
				{
					text: "完全绷不住…\n没有绷住的义务",
					textEn: "I can’t keep a straight face…\nI’m under no obligation to.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/gemini-bluray-dec07.png",
					width: 1280,
					height: 1482,
					alt: "一则关于 Gemini 把坏苹果刻在蓝光光盘表面的帖文",
					altEn:
						"A post about Gemini putting Bad Apple on the surface of a Blu-ray disc",
					fit: "contain",
				},
			],
		},
		{
			id: "research-long-read-dec07",
			date: "2026-12-07T09:44:00+08:00",
			content: "吓哭了😭😭\n分享图片",
			contentEn: "Scared to tears 😭😭\nSharing an image",
			contentParts: [
				{
					text: "吓哭了😭😭\n分享图片",
					textEn: "Scared to tears 😭😭\nSharing an image",
				},
			],
			images: [
				{
					src: "/assets/images/moments/research-long-read-dec07.png",
					width: 858,
					height: 4095,
					alt: "讨论科研选题、学术品味和研究能力的长图",
					altEn:
						"A long image discussing research questions, academic taste, and research skills",
					fit: "contain",
				},
			],
		},
		{
			id: "bilibili-BV1nKkCzjEjL",
			date: "2026-12-07T00:22:00+08:00",
			content:
				"此情可待成追忆，只是当时已惘然…\n我也想记住我的梦…在一起真的很幸福呀…",
			contentEn:
				"These feelings may one day be memories, though I was already lost in them then…\nI want to remember my dream too… We really were happy together…",
			contentParts: [
				{
					text: "此情可待成追忆，只是当时已惘然…",
					textEn:
						"These feelings may one day be memories, though I was already lost in them then…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					text: "\n我也想记住我的梦…在一起真的很幸福呀…",
					textEn:
						"\nI want to remember my dream too… We really were happy together…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9533d4d827199227a205247bf7b9526ea8ae7de2.webp",
						alt: "[鸣潮·致予新世界动态表情包_摸摸头]",
						altEn: "Head pat",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9533d4d827199227a205247bf7b9526ea8ae7de2.webp",
						alt: "[鸣潮·致予新世界动态表情包_摸摸头]",
						altEn: "Head pat",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1nKkCzjEjL/",
				title: "当你想要记住此刻经历的事：",
				titleEn: "When you want to remember what you’re experiencing right now",
				poster: {
					src: "/assets/images/moments/bilibili-BV1nKkCzjEjL.webp",
					alt: "当你想要记住此刻经历的事：：视频封面",
					altEn:
						"Video cover: When you want to remember what you’re experiencing right now",
				},
			},
		},
		{
			id: "bilibili-BV1XDCuz3Ehz",
			date: "2026-12-07T00:08:00+08:00",
			content: "赈灾粮……",
			contentEn: "Much-needed rations……",
			contentParts: [
				{
					text: "赈灾粮……",
					textEn: "Much-needed rations……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2dacb2fd47c53ee201539c79ee1e296ccc643d05.webp",
						alt: "[鸣潮·致予新世界动态表情包_为你打call]",
						altEn: "Cheering you on",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’m loaded",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1XDCuz3Ehz/",
				title: "纯爱VS.病娇",
				titleEn: "Pure love vs. yandere",
				poster: {
					src: "/assets/images/moments/bilibili-BV1XDCuz3Ehz.webp",
					alt: "纯爱VS.病娇：视频封面",
					altEn: "Video cover: Pure love vs. yandere",
				},
			},
		},
		{
			id: "bilibili-BV1BN15zNEuz",
			date: "2026-12-07T00:00:00+08:00",
			content: "诡异的像AI……但这居然™不是AI",
			contentEn:
				"It sounds uncannily like AI…… and somehow it’s really not AI.",
			contentParts: [
				{
					text: "诡异的像AI……但这居然™不是AI",
					textEn:
						"It sounds uncannily like AI…… and somehow it’s really not AI.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1BN15zNEuz/",
				title: "（中文自制音频）达妮卡？你听见了吗？那我再学一遍~听好喽~",
				titleEn:
					"Fan-made Chinese audio | Danika, did you hear me? I’ll imitate it again. Listen closely!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1BN15zNEuz.webp",
					alt: "（中文自制音频）达妮卡？你听见了吗？那我再学一遍~听好喽~：视频封面",
					altEn:
						"Video cover: Fan-made Chinese audio | Danika, did you hear me? I’ll imitate it again. Listen closely!",
				},
			},
		},
		{
			id: "bilibili-BV11ckezZESf",
			date: "2026-12-06T17:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV11ckezZESf/",
				title: "为了这3分49秒，我拍了五年《原神》【bilibilionly同人扶持计划】",
				titleEn:
					"Five years filming Genshin Impact for these 3 minutes and 49 seconds | bilibilionly fan creator program",
				poster: {
					src: "/assets/images/moments/bilibili-BV11ckezZESf.webp",
					alt: "为了这3分49秒，我拍了五年《原神》【bilibilionly同人扶持计划】：视频封面",
					altEn:
						"Video cover: Five years filming Genshin Impact for these 3 minutes and 49 seconds | bilibilionly fan creator program",
				},
			},
		},
		{
			id: "whole-world-dec06",
			date: "2026-12-06T19:40:00+08:00",
			content: "你是万千星辰中的一颗，于我而言却是整个世界...",
			contentEn:
				"You’re one of countless stars, yet to me you’re the whole world...",
		},
		// Relative Bilibili times are estimated from the screenshots. Ties keep feed order.
		{
			id: "bilibili-BV1P1k1ztE4u",
			date: "2026-12-06T16:00:00+08:00",
			content:
				"学英语来（doge）但是，中国最缺的教育：性教育、生死教育、感情教育…\n有些人就是谈性色变，已经深入到骨子里了…",
			contentEn:
				"Here to learn English (doge). But the subjects we need most in China are sex education, education about life and death, and education about relationships…\nSome people recoil at the very mention of sex. It’s ingrained in them…",
			contentParts: [
				{
					text: "学英语来（doge）",
					textEn: "Here to learn English (doge).",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It’s okay",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It’s okay",
					},
				},
				{
					text: "但是，中国最缺的教育：性教育、生死教育、感情教育…",
					textEn:
						" But the subjects we need most in China are sex education, education about life and death, and education about relationships…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					text: "\n有些人就是谈性色变，已经深入到骨子里了…",
					textEn:
						"\nSome people recoil at the very mention of sex. It’s ingrained in them…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "That’s odd",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "That’s odd",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1P1k1ztE4u/",
				title: "TED演讲：色情如何改变青少年",
				titleEn: "TED Talk: How pornography changes teenagers",
				poster: {
					src: "/assets/images/moments/bilibili-BV1P1k1ztE4u.webp",
					alt: "TED演讲：色情如何改变青少年：视频封面",
					altEn: "Video cover: TED Talk: How pornography changes teenagers",
				},
			},
		},
		{
			id: "bilibili-BV18pCwz7Epr",
			date: "2026-12-06T15:00:00+08:00",
			content: "已经压缩到了一种程度...",
			contentEn: "They’ve compressed it to quite an extent...",
			contentParts: [
				{
					text: "已经压缩到了一种程度...",
					textEn: "They’ve compressed it to quite an extent...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-117470ad53d730e2b94309ca8cfbdb34bc55fda9.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_我有个想法]",
						altEn: "I have an idea",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-117470ad53d730e2b94309ca8cfbdb34bc55fda9.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_我有个想法]",
						altEn: "I have an idea",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef6afce09287d987296061ba71160a34bb55ffd6.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_纸飞机]",
						altEn: "Paper airplane",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV18pCwz7Epr/",
				title: "全是细节！学前篇完结！《罗小黑》46集剧情解析！【年度动画巡礼】",
				titleEn:
					"So much detail! The preschool arc ends | The Legend of Luo Xiaohei, episode 46 breakdown",
				poster: {
					src: "/assets/images/moments/bilibili-BV18pCwz7Epr.webp",
					alt: "全是细节！学前篇完结！《罗小黑》46集剧情解析！【年度动画巡礼】：视频封面",
					altEn:
						"Video cover: So much detail! The preschool arc ends | The Legend of Luo Xiaohei, episode 46 breakdown",
				},
			},
		},
		{
			id: "bilibili-BV1c5yzzGEL9",
			date: "2026-12-06T15:00:00+08:00",
			content:
				"米OV依旧国产御三家，华为依旧路边一条。国际厂商依旧稳定发挥，苹果依旧表现出色",
			contentEn:
				"Xiaomi, OPPO and vivo are still the domestic big three. Huawei is still on the sidelines. International brands are as consistent as ever, and Apple still does well.",
			contentParts: [
				{
					text: "米OV依旧国产御三家，华为依旧路边一条。国际厂商依旧稳定发挥，苹果依旧表现出色",
					textEn:
						"Xiaomi, OPPO and vivo are still the domestic big three. Huawei is still on the sidelines. International brands are as consistent as ever, and Apple still does well.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’m loaded",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1c5yzzGEL9/",
				title: "极客湾手机影像大横评：哪家手机拍照强？",
				titleEn:
					"Geekerwan’s smartphone camera comparison: Which phone takes the best photos?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1c5yzzGEL9.webp",
					alt: "极客湾手机影像大横评：哪家手机拍照强？：视频封面",
					altEn:
						"Video cover: Geekerwan’s smartphone camera comparison: Which phone takes the best photos?",
				},
			},
		},
		{
			id: "bilibili-BV1bLkWzBEx3",
			date: "2026-12-06T15:00:00+08:00",
			content: "多走走...",
			contentEn: "Get out and see more...",
			contentParts: [
				{
					text: "多走走...",
					textEn: "Get out and see more...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0d607209dee106aa4df6904c11ac3cdd9d70c26f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_捏捏]",
						altEn: "Cheek pinch",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1bLkWzBEx3/",
				title: "一年一次，墨西哥人为什么在墓地过节？",
				titleEn: "Why do people in Mexico celebrate in cemeteries once a year?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1bLkWzBEx3.webp",
					alt: "一年一次，墨西哥人为什么在墓地过节？：视频封面",
					altEn:
						"Video cover: Why do people in Mexico celebrate in cemeteries once a year?",
				},
			},
		},
		{
			id: "bilibili-BV1TDyazeEuY",
			date: "2026-12-06T14:00:00+08:00",
			content: "孩子们，我每天也在逛澳洲底层人民的超市...",
			contentEn:
				"Kids, I shop at Australia’s budget supermarkets every day too...",
			contentParts: [
				{
					text: "孩子们，我每天也在逛澳洲底层人民的超市...",
					textEn:
						"Kids, I shop at Australia’s budget supermarkets every day too...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-5080487928ccced269919729c74a1e9bf30c899b.webp",
						alt: "[鸣潮·致予新世界动态表情包_再说一次？]",
						altEn: "Say that again?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-5080487928ccced269919729c74a1e9bf30c899b.webp",
						alt: "[鸣潮·致予新世界动态表情包_再说一次？]",
						altEn: "Say that again?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1TDyazeEuY/",
				title: "美国底层超市VS顶层超市！美食物价相差15倍有多离谱？",
				titleEn:
					"Budget vs. high-end supermarkets in the US: How wild is a 15-fold price difference?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1TDyazeEuY.webp",
					alt: "美国底层超市VS顶层超市！美食物价相差15倍有多离谱？：视频封面",
					altEn:
						"Video cover: Budget vs. high-end supermarkets in the US: How wild is a 15-fold price difference?",
				},
			},
		},
		{
			id: "bilibili-BV1iCk2zmEEz",
			date: "2026-12-06T14:00:00+08:00",
			content:
				"nbnb，真的很难想象这是国模...MiniMax这回真的很厉害娅...眩晕瘫坐了",
			contentEn:
				"Wow, it’s hard to believe this is a Chinese model... MiniMax really pulled it off this time... I’m dizzy. I’ve just slumped into my chair.",
			contentParts: [
				{
					text: "nbnb，真的很难想象这是国模...MiniMax这回真的很厉害娅...",
					textEn:
						"Wow, it’s hard to believe this is a Chinese model... MiniMax really pulled it off this time...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					text: "眩晕瘫坐了",
					textEn: " I’m dizzy. I’ve just slumped into my chair.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1iCk2zmEEz/",
				title: "「实测」MiniMax M4 ：开始反击！这段时间看清了很多人...",
				titleEn:
					"Hands-on with MiniMax M4: The comeback begins! I’ve seen a lot of people more clearly lately...",
				poster: {
					src: "/assets/images/moments/bilibili-BV1iCk2zmEEz.webp",
					alt: "「实测」MiniMax M4 ：开始反击！这段时间看清了很多人...：视频封面",
					altEn:
						"Video cover: Hands-on with MiniMax M4: The comeback begins! I’ve seen a lot of people more clearly lately...",
				},
			},
		},
		{
			id: "bilibili-BV1y1kezZE4f-dec06",
			date: "2026-12-06T12:00:00+08:00",
			content:
				"只要是我喜欢的那个她，我自然会毫无保留…私以为辩论主要的点在于何为毫无保留…但我定会以我的能力，毫无保留…",
			contentEn:
				"If it’s the girl I love, of course I’ll give her my whole heart… I think the real debate is over what it means to hold nothing back… But I know I’ll give her everything I can…",
			contentParts: [
				{
					text: "只要是我喜欢的那个她，我自然会毫无保留…",
					textEn:
						"If it’s the girl I love, of course I’ll give her my whole heart…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					text: "私以为辩论主要的点在于何为毫无保留…",
					textEn:
						" I think the real debate is over what it means to hold nothing back…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					text: "但我定会以我的能力，毫无保留…",
					textEn: " But I know I’ll give her everything I can…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’m loaded",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’m loaded",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1y1kezZE4f/",
				title:
					"“恋爱脑”被群嘲的时代，还要不要毫无保留地爱一个人 | 2026bilibili老友赛",
				titleEn:
					"Should we still love someone wholeheartedly when being a hopeless romantic gets mocked? | 2026 Bilibili Debate",
				poster: {
					src: "/assets/images/moments/bilibili-BV1y1kezZE4f.webp",
					alt: "“恋爱脑”被群嘲的时代，还要不要毫无保留地爱一个人 | 2026bilibili老友赛：视频封面",
					altEn:
						"Video cover: Should we still love someone wholeheartedly when being a hopeless romantic gets mocked? | 2026 Bilibili Debate",
				},
			},
		},
		{
			id: "bilibili-BV19skpzkET3",
			date: "2026-12-06T11:00:00+08:00",
			content: "唉.....",
			contentEn: "Sigh.....",
			contentParts: [
				{
					text: "唉.....",
					textEn: "Sigh.....",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9533d4d827199227a205247bf7b9526ea8ae7de2.webp",
						alt: "[鸣潮·致予新世界动态表情包_摸摸头]",
						altEn: "Head pat",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV19skpzkET3/",
				title: "缺爱，是农村青年乃至许多中国男性的共同困境",
				titleEn:
					"Going without affection is a common struggle for rural youth and many men in China",
				poster: {
					src: "/assets/images/moments/bilibili-BV19skpzkET3.webp",
					alt: "缺爱，是农村青年乃至许多中国男性的共同困境：视频封面",
					altEn:
						"Video cover: Going without affection is a common struggle for rural youth and many men in China",
				},
			},
		},
		{
			id: "bilibili-BV13MkYzNERY",
			date: "2026-12-06T11:00:00+08:00",
			content:
				"介意。很介意。看到的评论也是我想说的，“可能是被神秘二次元腌入味了，所以我的择偶洁癖已经严重到一种程度了，对我来说真正的爱两方应该是绝对纯洁绝对白纸的，不应该谈过\n这种想法可能会被情感经历比较丰富的人觉得离谱，但自己的确也不想改变这种想法，也因为曾经喜欢过别的女孩所以觉得自己是不干净的，不打算去谈什么恋爱了。”",
			contentEn:
				"Yes. It bothers me a lot. A comment I saw put it exactly how I feel. “Maybe I’ve spent so long immersed in anime that it’s seeped into me. My ideas about a partner are so strict now that, to me, real love means both people should come to it with a completely clean slate, having never dated anyone before.\nPeople who’ve had more relationship experience might find that ridiculous, but I genuinely don’t want to change how I feel. And because I’ve liked another girl before, I don’t feel I meet that standard either. I don’t plan to date anyone anymore.”",
			contentParts: [
				{
					text: "介意。很介意。",
					textEn: "Yes. It bothers me a lot.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					text: "看到的评论也是我想说的，“可能是被神秘二次元腌入味了，所以我的择偶洁癖已经严重到一种程度了，对我来说真正的爱两方应该是绝对纯洁绝对白纸的，不应该谈过\n这种想法可能会被情感经历比较丰富的人觉得离谱，但自己的确也不想改变这种想法，也因为曾经喜欢过别的女孩所以觉得自己是不干净的，不打算去谈什么恋爱了。”",
					textEn:
						" A comment I saw put it exactly how I feel. “Maybe I’ve spent so long immersed in anime that it’s seeped into me. My ideas about a partner are so strict now that, to me, real love means both people should come to it with a completely clean slate, having never dated anyone before.\nPeople who’ve had more relationship experience might find that ridiculous, but I genuinely don’t want to change how I feel. And because I’ve liked another girl before, I don’t feel I meet that standard either. I don’t plan to date anyone anymore.”",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV13MkYzNERY/",
				title: "🐧咕哒子你介意你爱的从者爱过别人吗",
				titleEn:
					"🐧 Gudako, does it bother you that the Servant you love once loved someone else?",
				poster: {
					src: "/assets/images/moments/bilibili-BV13MkYzNERY.webp",
					alt: "🐧咕哒子你介意你爱的从者爱过别人吗：视频封面",
					altEn:
						"Video cover: 🐧 Gudako, does it bother you that the Servant you love once loved someone else?",
				},
			},
		},
		{
			id: "bilibili-BV1ew19z6Evg",
			date: "2026-12-06T11:00:00+08:00",
			content: "唉…隐喻…\n为何如此呢…但就是如此娅…",
			contentEn:
				"Sigh… the metaphor…\nWhy is it like this… but that’s how it is…",
			contentParts: [
				{
					text: "唉…隐喻…",
					textEn: "Sigh… the metaphor…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					text: "\n为何如此呢…但就是如此娅…",
					textEn: "\nWhy is it like this… but that’s how it is…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ew19z6Evg/",
				title: "孙悟空之食佛【AI全民制作人】",
				titleEn: "Sun Wukong and the Buddha Eaters | AI Creator Showcase",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ew19z6Evg.webp",
					alt: "孙悟空之食佛【AI全民制作人】：视频封面",
					altEn:
						"Video cover: Sun Wukong and the Buddha Eaters | AI Creator Showcase",
				},
			},
		},
		{
			id: "bilibili-BV15Pkvz1Ejj",
			date: "2026-12-06T11:00:00+08:00",
			content: "这期的评论区也太太太可爱了吧！",
			contentEn: "The comments on this one are way too cute!",
			contentParts: [
				{
					text: "这期的评论区也太太太可爱了吧！",
					textEn: "The comments on this one are way too cute!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV15Pkvz1Ejj/",
				title: "咚咚咚~《星布谷地》开门啦！",
				titleEn: "Knock, knock, knock! Petit Planet is open!",
				poster: {
					src: "/assets/images/moments/bilibili-BV15Pkvz1Ejj.webp",
					alt: "咚咚咚~《星布谷地》开门啦！：视频封面",
					altEn: "Video cover: Knock, knock, knock! Petit Planet is open!",
				},
			},
		},
		{
			id: "bilibili-BV1Nrkaz9ETQ",
			date: "2026-12-06T11:00:00+08:00",
			content: "太好玩了这个…",
			contentEn: "This one’s so much fun…",
			contentParts: [
				{
					text: "太好玩了这个…",
					textEn: "This one’s so much fun…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1Nrkaz9ETQ/",
				title: "【难绷世界】2：专心“架狙”的骷髅",
				titleEn: "Ridiculous World, episode 2: A skeleton locked in on sniping",
				poster: {
					src: "/assets/images/moments/bilibili-BV1Nrkaz9ETQ.webp",
					alt: "【难绷世界】2：专心“架狙”的骷髅：视频封面",
					altEn:
						"Video cover: Ridiculous World, episode 2: A skeleton locked in on sniping",
				},
			},
		},
		{
			id: "bilibili-BV1YU1YzmEyJ",
			date: "2026-12-06T10:00:00+08:00",
			content:
				"或许是不知梦的缘故，流离之人追逐幻影此情可待成追忆，只是当时已惘然…",
			contentEn:
				"Perhaps because they can’t tell it’s a dream, those who wander chase illusions. These feelings may one day be memories, though I was already lost in them then…",
			contentParts: [
				{
					text: "或许是不知梦的缘故，流离之人追逐幻影",
					textEn:
						"Perhaps because they can’t tell it’s a dream, those who wander chase illusions.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "A heart for you",
					},
				},
				{
					text: "此情可待成追忆，只是当时已惘然…",
					textEn:
						" These feelings may one day be memories, though I was already lost in them then…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1YU1YzmEyJ/",
				title: "有种怅然若失的感觉...",
				titleEn: "That feeling of being at a loss...",
				poster: {
					src: "/assets/images/moments/bilibili-BV1YU1YzmEyJ.webp",
					alt: "有种怅然若失的感觉...：视频封面",
					altEn: "Video cover: That feeling of being at a loss...",
				},
			},
		},
		{
			id: "bilibili-BV13F1LztEud",
			date: "2026-12-06T10:00:00+08:00",
			content: "归终…我的归终…",
			contentEn: "Guizhong… my Guizhong…",
			contentParts: [
				{
					text: "归终…我的归终…",
					textEn: "Guizhong… my Guizhong…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV13F1LztEud/",
				title: "【现代篇】钟离：我就说这咖啡不能喝，喝出幻觉了。等等不是幻觉吗",
				titleEn:
					"Modern AU | Zhongli: I knew I shouldn’t drink that coffee. Now I’m hallucinating. Wait, it’s real?",
				poster: {
					src: "/assets/images/moments/bilibili-BV13F1LztEud.webp",
					alt: "【现代篇】钟离：我就说这咖啡不能喝，喝出幻觉了。等等不是幻觉吗：视频封面",
					altEn:
						"Video cover: Modern AU | Zhongli: I knew I shouldn’t drink that coffee. Now I’m hallucinating. Wait, it’s real?",
				},
			},
		},
		{
			id: "bilibili-BV1ebs167EHy",
			date: "2026-12-06T10:00:00+08:00",
			content: "AI查重，然后AI降重...其实是大学这种组织形式已经不适应AI时代了",
			contentEn:
				"Use AI to check for plagiarism, then use AI to rewrite it... The way universities are organized just doesn’t fit the AI era anymore.",
			contentParts: [
				{
					text: "AI查重，然后AI降重...其实是大学这种组织形式已经不适应AI时代了",
					textEn:
						"Use AI to check for plagiarism, then use AI to rewrite it... The way universities are organized just doesn’t fit the AI era anymore.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ebs167EHy/",
				title: "AI正在摧毁大学考核体系？论文暴增带来的问题！",
				titleEn:
					"Is AI destroying university assessment? The trouble with a surge in papers",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ebs167EHy.webp",
					alt: "AI正在摧毁大学考核体系？论文暴增带来的问题！：视频封面",
					altEn:
						"Video cover: Is AI destroying university assessment? The trouble with a surge in papers",
				},
			},
		},
		{
			id: "bilibili-BV11Ux968EZ1",
			date: "2026-12-06T00:00:00+08:00",
			content: "炸绷了…\n主要是胡桃工具箱还回来评论了，IP美国…",
			contentEn:
				"I lost it…\nMostly because Hu Tao Toolbox came back to comment, with a US IP location…",
			contentParts: [
				{
					text: "炸绷了…",
					textEn: "I lost it…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It’s okay",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It’s okay",
					},
				},
				{
					text: "\n主要是胡桃工具箱还回来评论了，IP美国…",
					textEn:
						"\nMostly because Hu Tao Toolbox came back to comment, with a US IP location…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-f417f03c04c919547dafe18dfacf86d605b0403f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_拔刀]",
						altEn: "Drawing a sword",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-f417f03c04c919547dafe18dfacf86d605b0403f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_拔刀]",
						altEn: "Drawing a sword",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV11Ux968EZ1/",
				title: "以防你不知道今天是胡桃工具箱坠机一周年",
				titleEn:
					"In case you didn’t know, it’s been a year since Hu Tao Toolbox went down",
				poster: {
					src: "/assets/images/moments/bilibili-BV11Ux968EZ1.webp",
					alt: "以防你不知道今天是胡桃工具箱坠机一周年：视频封面",
					altEn:
						"Video cover: In case you didn’t know, it’s been a year since Hu Tao Toolbox went down",
				},
			},
		},
		{
			id: "bilibili-BV1USsb6ZENH",
			date: "2026-12-06T00:00:00+08:00",
			content: "这期真的太™难崩了……🤣\n“ We are the war”",
			contentEn:
				"I seriously can’t keep it together with this one……🤣\n“We are the war”",
			contentParts: [
				{
					text: "这期真的太™难崩了……🤣",
					textEn: "I seriously can’t keep it together with this one……🤣",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
				{
					text: "\n“ We are the war”",
					textEn: "\n“We are the war”",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1USsb6ZENH/",
				title: "世界和平",
				titleEn: "World Peace",
				poster: {
					src: "/assets/images/moments/bilibili-BV1USsb6ZENH.webp",
					alt: "世界和平：视频封面",
					altEn: "Video cover: World Peace",
				},
			},
		},
		{
			id: "bilibili-BV1uR1kziEAE",
			date: "2026-12-06T00:00:00+08:00",
			content: "？？你这音乐对吗…？",
			contentEn: "?? Are you sure that’s the right music…?",
			contentParts: [
				{
					text: "？？你这音乐对吗…？",
					textEn: "?? Are you sure that’s the right music…?",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "That’s odd",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1uR1kziEAE/",
				title: "铃妹说哲哥是妹控！你们不会已经牵过手了吧😋",
				titleEn:
					"Belle says Wise is a siscon! Have you two already held hands? 😋",
				poster: {
					src: "/assets/images/moments/bilibili-BV1uR1kziEAE.webp",
					alt: "铃妹说哲哥是妹控！你们不会已经牵过手了吧😋：视频封面",
					altEn:
						"Video cover: Belle says Wise is a siscon! Have you two already held hands? 😋",
				},
			},
		},
		{
			id: "bilibili-BV1ct19zXESF",
			date: "2026-12-06T00:00:00+08:00",
			content: "如果不在意，为什么想快点走出来…如果在意，为什么要快点走出来…",
			contentEn:
				"If it doesn’t matter to me, why do I want to move on so fast… If it does matter, why should I have to move on so fast…",
			contentParts: [
				{
					text: "如果不在意，为什么想快点走出来…如果在意，为什么要快点走出来…",
					textEn:
						"If it doesn’t matter to me, why do I want to move on so fast… If it does matter, why should I have to move on so fast…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9533d4d827199227a205247bf7b9526ea8ae7de2.webp",
						alt: "[鸣潮·致予新世界动态表情包_摸摸头]",
						altEn: "Head pat",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ct19zXESF/",
				title: "有些关系就是这样你越想快点走出来 ，它越拖着你让你走不动。",
				titleEn:
					"Some relationships are like that: the harder you try to move on, the more they hold you back.",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ct19zXESF.webp",
					alt: "有些关系就是这样你越想快点走出来 ，它越拖着你让你走不动。：视频封面",
					altEn:
						"Video cover: Some relationships are like that: the harder you try to move on, the more they hold you back.",
				},
			},
		},
		// Relative source times are approximate. Items from the same hour keep the feed order.
		{
			id: "bilibili-BV1y1kezZE4f",
			date: "2026-12-05T16:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2dacb2fd47c53ee201539c79ee1e296ccc643d05.webp",
						alt: "[鸣潮·致予新世界动态表情包_为你打call]",
						altEn: "Cheering you on",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2dacb2fd47c53ee201539c79ee1e296ccc643d05.webp",
						alt: "[鸣潮·致予新世界动态表情包_为你打call]",
						altEn: "Cheering you on",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1y1kezZE4f/",
				title:
					"“恋爱脑”被群嘲的时代，还要不要毫无保留地爱一个人 | 2026bilibili老友赛",
				titleEn:
					"Should we still love someone wholeheartedly when being a hopeless romantic gets mocked? | 2026 Bilibili Debate",
				poster: {
					src: "/assets/images/moments/bilibili-BV1y1kezZE4f.webp",
					alt: "“恋爱脑”被群嘲的时代，还要不要毫无保留地爱一个人 | 2026bilibili老友赛：视频封面",
					altEn:
						"Video cover: Should we still love someone wholeheartedly when being a hopeless romantic gets mocked? | 2026 Bilibili Debate",
				},
			},
		},
		{
			id: "bilibili-BV1fG1rz5Eqz",
			date: "2026-12-05T15:00:00+08:00",
			content: "完全天才来的…",
			contentEn: "That’s pure genius…",
			contentParts: [
				{ text: "完全天才来的…", textEn: "That’s pure genius…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1fG1rz5Eqz/",
				title: "毕加索",
				titleEn: "Picasso",
				poster: {
					src: "/assets/images/moments/bilibili-BV1fG1rz5Eqz.webp",
					alt: "毕加索：视频封面",
					altEn: "Video cover: Picasso",
				},
			},
		},
		{
			id: "bilibili-BV16Wk6zTEVk",
			date: "2026-12-05T15:00:00+08:00",
			content: "妙啊…",
			contentEn: "Brilliant…",
			contentParts: [
				{ text: "妙啊…", textEn: "Brilliant…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV16Wk6zTEVk/",
				title: "创意原来这么简单的吗",
				titleEn: "Is creativity really this simple?",
				poster: {
					src: "/assets/images/moments/bilibili-BV16Wk6zTEVk.webp",
					alt: "创意原来这么简单的吗：视频封面",
					altEn: "Video cover: Is creativity really this simple?",
				},
			},
		},
		{
			id: "bilibili-BV1BZkszZEYG",
			date: "2026-12-05T12:00:00+08:00",
			content: "哇…",
			contentEn: "Wow…",
			contentParts: [
				{ text: "哇…", textEn: "Wow…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2dacb2fd47c53ee201539c79ee1e296ccc643d05.webp",
						alt: "[鸣潮·致予新世界动态表情包_为你打call]",
						altEn: "Cheering you on",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-2dacb2fd47c53ee201539c79ee1e296ccc643d05.webp",
						alt: "[鸣潮·致予新世界动态表情包_为你打call]",
						altEn: "Cheering you on",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’ve got plenty of money",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-da70f8576272fcedaefb7e0cb3628b32327d6aa9.webp",
						alt: "[鸣潮·致予新世界动态表情包_姐有的是钱]",
						altEn: "I’ve got plenty of money",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1BZkszZEYG/",
				title: "一首你一定没听过的古风歌，也是一首写尽遗憾和怅惘的歌",
				titleEn:
					"A traditional-style song you’ve probably never heard, full of regret and longing",
				poster: {
					src: "/assets/images/moments/bilibili-BV1BZkszZEYG.webp",
					alt: "一首你一定没听过的古风歌，也是一首写尽遗憾和怅惘的歌：视频封面",
					altEn:
						"Video cover: A traditional-style song you’ve probably never heard, full of regret and longing",
				},
			},
		},
		{
			id: "bilibili-BV1hjkxz1E4x",
			date: "2026-12-05T11:00:00+08:00",
			content: "∫f'(x)dx",
			contentEn: "∫f'(x)dx",
			contentParts: [
				{ text: "∫f'(x)dx ", textEn: "∫f'(x)dx " },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1hjkxz1E4x/",
				title:
					"全网首发《雨爱》活司凤版⚡现代最燃vs史上最燃⚡【新宿决战完整版】",
				titleEn:
					"Rainie Love remix | The strongest of today vs. the strongest in history | Full Shinjuku showdown",
				poster: {
					src: "/assets/images/moments/bilibili-BV1hjkxz1E4x.webp",
					alt: "全网首发《雨爱》活司凤版⚡现代最燃vs史上最燃⚡【新宿决战完整版】：视频封面",
					altEn:
						"Video cover: Rainie Love remix | The strongest of today vs. the strongest in history | Full Shinjuku showdown",
				},
			},
		},
		{
			id: "comfort-dec05",
			date: "2026-12-05T01:00:00+08:00",
			content: "呜呜呜…",
			contentEn: "Sob…",
			contentParts: [
				{ text: "呜呜呜…", textEn: "Sob…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/comfort-dec05.png",
					width: 1280,
					height: 1343,
					alt: "关于真心喜欢一个人时会害怕什么的讨论截图",
					altEn:
						"Screenshot of a discussion about what someone fears when they truly love you",
					fit: "contain",
				},
			],
		},
		{
			id: "bilibili-BV1jV8M6hEf2",
			date: "2026-12-05T00:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1jV8M6hEf2/",
				title: "后来遇到的人都像你，但都不是你",
				titleEn:
					"Everyone I met after you reminded me of you, but none of them was you",
				poster: {
					src: "/assets/images/moments/bilibili-BV1jV8M6hEf2.webp",
					alt: "后来遇到的人都像你，但都不是你：视频封面",
					altEn:
						"Video cover: Everyone I met after you reminded me of you, but none of them was you",
				},
			},
		},
		{
			id: "bilibili-BV1ty1ezgEMc",
			date: "2026-12-05T00:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7095c5c8ed5679986a8ee7200881e2b92b9a3a69.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_疑惑]",
						altEn: "Confused",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7095c5c8ed5679986a8ee7200881e2b92b9a3a69.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_疑惑]",
						altEn: "Confused",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7095c5c8ed5679986a8ee7200881e2b92b9a3a69.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_疑惑]",
						altEn: "Confused",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ty1ezgEMc/",
				title: "打死都别绝交的两种朋友。",
				titleEn: "Two kinds of friends you should never cut off",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ty1ezgEMc.webp",
					alt: "打死都别绝交的两种朋友。：视频封面",
					altEn: "Video cover: Two kinds of friends you should never cut off",
				},
			},
		},
		{
			id: "bilibili-BV1U9ypz6EVn",
			date: "2026-12-04T23:00:00+08:00",
			content: "怅然若失，恍若隔世…\n“人有悲欢离合，月有阴晴圆缺，此事古难全…”",
			contentEn:
				"It feels like I’ve lost something, like it all happened a lifetime ago…\n“People know joy and sorrow, meetings and partings. The moon waxes and wanes. Nothing has ever been perfect…”",
			contentParts: [
				{
					text: "怅然若失，恍若隔世…",
					textEn:
						"It feels like I’ve lost something, like it all happened a lifetime ago…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					text: "\n“人有悲欢离合，月有阴晴圆缺，此事古难全…”",
					textEn:
						"\n“People know joy and sorrow, meetings and partings. The moon waxes and wanes. Nothing has ever been perfect…”",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1U9ypz6EVn/",
				title: "“与世长辞是我们最好的结局 销声匿迹是一场硬仗”",
				titleEn:
					"“Leaving this world is our best ending. Disappearing without a trace is the hard part.”",
				poster: {
					src: "/assets/images/moments/bilibili-BV1U9ypz6EVn.webp",
					alt: "“与世长辞是我们最好的结局 销声匿迹是一场硬仗”：视频封面",
					altEn:
						"Video cover: “Leaving this world is our best ending. Disappearing without a trace is the hard part.”",
				},
			},
		},
		{
			id: "bilibili-BV11pyszzEPM",
			date: "2026-12-04T23:00:00+08:00",
			content: "大海捞针一样的，不是试卷，而是她呀",
			contentEn:
				"It was like looking for a needle in a haystack. I was looking for her, not an exam paper.",
			contentParts: [
				{
					text: "大海捞针一样的，不是试卷，而是她呀",
					textEn:
						"It was like looking for a needle in a haystack. I was looking for her, not an exam paper.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV11pyszzEPM/",
				title: "少年人的暗恋不就是如此疯狂吗",
				titleEn: "Isn’t that how wild a teenage crush can be?",
				poster: {
					src: "/assets/images/moments/bilibili-BV11pyszzEPM.webp",
					alt: "少年人的暗恋不就是如此疯狂吗：视频封面",
					altEn: "Video cover: Isn’t that how wild a teenage crush can be?",
				},
			},
		},
		{
			id: "bilibili-BV1C41kz9EYy",
			date: "2026-12-04T23:00:00+08:00",
			content:
				"我们是挚友啊…\n以前说过：“放心，如果遇不见自己爱和喜欢的人，就单身一辈子了…毕竟...这么多年都已经过去了”",
			contentEn:
				"We’re close friends…\nI once said, “Don’t worry. If I never meet someone I truly love, I’ll stay single for life… After all… so many years have already passed.”",
			contentParts: [
				{ text: "我们是挚友啊…", textEn: "We’re close friends…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					text: "\n以前说过：“放心，如果遇不见自己爱和喜欢的人，就单身一辈子了…毕竟...这么多年都已经过去了”",
					textEn:
						"\nI once said, “Don’t worry. If I never meet someone I truly love, I’ll stay single for life… After all… so many years have already passed.”",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1C41kz9EYy/",
				title: "🐧咕哒子只能去相亲了",
				titleEn: "🐧 Gudako has no choice but to go on a blind date",
				poster: {
					src: "/assets/images/moments/bilibili-BV1C41kz9EYy.webp",
					alt: "🐧咕哒子只能去相亲了：视频封面",
					altEn:
						"Video cover: 🐧 Gudako has no choice but to go on a blind date",
				},
			},
		},
		{
			id: "bilibili-BV1FB1vzPEtL",
			date: "2026-12-04T22:00:00+08:00",
			content: "我最爱的赤石科技娅！！\n我真的要笑死了",
			contentEn: "My favorite redstone tech!!\nI’m actually dying laughing",
			contentParts: [
				{
					text: "我最爱的赤石科技娅！！",
					textEn: "My favorite redstone tech!!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believed that?",
					},
				},
				{ text: "\n我真的要笑死了", textEn: "\nI’m actually dying laughing" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-346deace16b660643b67da13d98202e2ed6d83a8.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊...我吗？]",
						altEn: "Uh… me?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-346deace16b660643b67da13d98202e2ed6d83a8.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊...我吗？]",
						altEn: "Uh… me?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1FB1vzPEtL/",
				title: "【赤石科技大赛】太空救援行动！！",
				titleEn: "Redstone Technology Contest: Space Rescue!!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1FB1vzPEtL.webp",
					alt: "【赤石科技大赛】太空救援行动！！：视频封面",
					altEn: "Video cover: Redstone Technology Contest: Space Rescue!!",
				},
			},
		},
		{
			id: "bilibili-BV16yyhzUEvF",
			date: "2026-12-04T14:21:00+08:00",
			content: "只是你喜欢上「她」了…",
			contentEn: "You’ve just fallen for her…",
			contentParts: [
				{
					text: "只是你喜欢上「她」了…",
					textEn: "You’ve just fallen for her…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV16yyhzUEvF/",
				title: "“心理学金句”",
				titleEn: "“A psychology quote”",
				poster: {
					src: "/assets/images/moments/bilibili-BV16yyhzUEvF.webp",
					alt: "“心理学金句”：视频封面",
					altEn: "Video cover: “A psychology quote”",
				},
			},
		},
		{
			id: "bilibili-BV1QQkvzkEHg",
			date: "2026-12-04T14:21:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1QQkvzkEHg/",
				title:
					"他的拍照技术很差 第一次翻他相册 我甚至怀疑我俩谈的是不是同一段恋爱",
				titleEn:
					"He’s terrible at taking photos. The first time I saw his camera roll, I wondered if we were in the same relationship",
				poster: {
					src: "/assets/images/moments/bilibili-BV1QQkvzkEHg.webp",
					alt: "他的拍照技术很差 第一次翻他相册 我甚至怀疑我俩谈的是不是同一段恋爱：视频封面",
					altEn:
						"Video cover: He’s terrible at taking photos. The first time I saw his camera roll, I wondered if we were in the same relationship",
				},
			},
		},
		{
			id: "bilibili-BV1gwk6zpELT",
			date: "2026-12-04T14:13:00+08:00",
			content: "？？？",
			contentEn: "???",
			contentParts: [
				{ text: "？？？", textEn: "???" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying!",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1gwk6zpELT/",
				title: "AI攻克泛函分析百年未解难题：不变子空间问题",
				titleEn:
					"AI tackles the century-old invariant subspace problem in functional analysis",
				poster: {
					src: "/assets/images/moments/bilibili-BV1gwk6zpELT.webp",
					alt: "AI攻克泛函分析百年未解难题：不变子空间问题：视频封面",
					altEn:
						"Video cover: AI tackles the century-old invariant subspace problem in functional analysis",
				},
			},
		},
		{
			id: "bilibili-BV11H1hztE5q",
			date: "2026-12-04T12:25:00+08:00",
			content: "你™也低垂果实…？？！",
			contentEn: "You’re low-hanging fruit too, damn it…??!",
			contentParts: [
				{
					text: "你™也低垂果实…？？！",
					textEn: "You’re low-hanging fruit too, damn it…??!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV11H1hztE5q/",
				title: "Lumine2发布，AIforGaming的黎曼时刻？原神也成为低垂果实！",
				titleEn:
					"Lumine2 releases: a Riemann moment for AI gaming? Even Genshin is low-hanging fruit now",
				poster: {
					src: "/assets/images/moments/bilibili-BV11H1hztE5q.webp",
					alt: "Lumine2发布，AIforGaming的黎曼时刻？原神也成为低垂果实！：视频封面",
					altEn:
						"Video cover: Lumine2 releases: a Riemann moment for AI gaming? Even Genshin is low-hanging fruit now",
				},
			},
		},
		{
			id: "bilibili-BV1WbkqzTEve",
			date: "2026-12-04T12:24:00+08:00",
			content: "老模师了…",
			contentEn: "A veteran modder at work…",
			contentParts: [
				{ text: "老模师了…", textEn: "A veteran modder at work…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying!",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1WbkqzTEve/",
				title: "你需要一个视频升级模板以观看此视频",
				titleEn: "You need a video upgrade template to watch this video",
				poster: {
					src: "/assets/images/moments/bilibili-BV1WbkqzTEve.webp",
					alt: "你需要一个视频升级模板以观看此视频：视频封面",
					altEn:
						"Video cover: You need a video upgrade template to watch this video",
				},
			},
		},
		{
			id: "bilibili-BV1p21XzDEdA",
			date: "2026-12-04T11:45:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1p21XzDEdA/",
				title:
					"我以前特别不理解 为什么有些女生会因为男朋友记不住自己的喜好生气",
				titleEn:
					"I used to wonder why some girls got upset when their boyfriends forgot what they liked",
				poster: {
					src: "/assets/images/moments/bilibili-BV1p21XzDEdA.webp",
					alt: "我以前特别不理解 为什么有些女生会因为男朋友记不住自己的喜好生气：视频封面",
					altEn:
						"Video cover: I used to wonder why some girls got upset when their boyfriends forgot what they liked",
				},
			},
		},
		{
			id: "bilibili-BV1n81kzQErs",
			date: "2026-12-04T11:40:00+08:00",
			content:
				"你说比7.ZIP更小，我不屑一顾……\n但你几千倍的反向压缩，那我真得看看了",
			contentEn:
				"Smaller than 7.ZIP? I’d shrug…\nBut reverse compression by several thousand times? Now I’ve got to see that.",
			contentParts: [
				{
					text: "你说比7.ZIP更小，我不屑一顾……\n但你几千倍的反向压缩，那我真得看看了",
					textEn:
						"Smaller than 7.ZIP? I’d shrug…\nBut reverse compression by several thousand times? Now I’ve got to see that.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1n81kzQErs/",
				title: "【见证历史】我写出了远远大于7z压缩率的压缩算法！",
				titleEn:
					"Witness history: I wrote a compression algorithm with a ratio far greater than 7z!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1n81kzQErs.webp",
					alt: "【见证历史】我写出了远远大于7z压缩率的压缩算法！：视频封面",
					altEn:
						"Video cover: Witness history: I wrote a compression algorithm with a ratio far greater than 7z!",
				},
			},
		},
		{
			id: "learning-from-need-dec03",
			date: "2026-12-03",
			content:
				"显而易见…\n孩子们，私以为从真实的需求出发，才有动机去学习系统性思维，学一些计算机底层的东西……其实这一切也得益于我超高频使用AI Agent……加油吧国内的大学生朋友们…",
			contentEn:
				"It seems obvious…\nTo me, it’s a real need that gives you a reason to learn systems thinking and some of the fundamentals of computing… Using AI agents all the time has helped me get there, too…Hang in there, my friends at universities in China…",
			contentParts: [
				{
					text: "显而易见…\n孩子们，私以为从真实的需求出发，才有动机去学习系统性思维，学一些计算机底层的东西……其实这一切也得益于我超高频使用AI Agent……",
					textEn:
						"It seems obvious…\nTo me, it’s a real need that gives you a reason to learn systems thinking and some of the fundamentals of computing… Using AI agents all the time has helped me get there, too…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					text: "加油吧国内的大学生朋友们…",
					textEn: "Hang in there, my friends at universities in China…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/learning-from-need-dec03-1.png",
					width: 1280,
					height: 2351,
					alt: "大学生活与学习计算机的讨论截图",
					altEn:
						"Screenshot of a discussion about university life and learning computing",
					fit: "contain",
				},
				{
					src: "/assets/images/moments/learning-from-need-dec03-2.png",
					width: 1280,
					height: 2496,
					alt: "关于找到自己真正想做的事的文字截图",
					altEn: "Screenshot of advice on finding what you really want to do",
					fit: "contain",
				},
			],
		},
		{
			id: "bilibili-BV1qx1izcEGY",
			date: "2026-12-03",
			content: "AAA数学核弹批发🤣…\n这是真的瘫坐…",
			contentEn:
				"AAA Wholesale mathematical nukes 🤣…\nThis really has me slumped in my chair…",
			contentParts: [
				{
					text: "AAA数学核弹批发🤣…",
					textEn: "AAA Wholesale mathematical nukes 🤣…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					text: "\n这是真的瘫坐…",
					textEn: "\nThis really has me slumped in my chair…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1qx1izcEGY/",
				title: "18岁少年搭建AI数学平台，并攻克2600个问题",
				titleEn:
					"An 18-year-old builds an AI maths platform and solves 2,600 problems",
				poster: {
					src: "/assets/images/moments/bilibili-BV1qx1izcEGY.webp",
					alt: "18岁少年搭建AI数学平台，并攻克2600个问题：视频封面",
					altEn:
						"Video cover: An 18-year-old builds an AI maths platform and solves 2,600 problems",
				},
			},
		},
		{
			id: "bilibili-BV13RMn6vEmE",
			date: "2026-12-03",
			content:
				"纯爱是原则…不论如何变化，都会坚守娅…我也很想和她一起…我很传统，一生一世一双人罢了…Long live pure Love ！！！（纯爱万岁！）😘😘",
			contentEn:
				"Pure love is a principle…Whatever changes, I’ll stick to it… I really want to be with her, too…I’m pretty traditional. Just two people together for life…Long live pure Love!!! 😘😘",
			contentParts: [
				{ text: "纯爱是原则…", textEn: "Pure love is a principle…" },
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					text: "不论如何变化，都会坚守娅…我也很想和她一起…",
					textEn:
						"Whatever changes, I’ll stick to it… I really want to be with her, too…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					text: "我很传统，一生一世一双人罢了…",
					textEn: "I’m pretty traditional. Just two people together for life…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending you a heart",
					},
				},
				{
					text: "Long live pure Love ！！！（纯爱万岁！）😘😘",
					textEn: "Long live pure Love!!! 😘😘",
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV13RMn6vEmE/",
				title: "纯爱已经变成了一种小众的性癖",
				titleEn: "Pure love has become a niche kink",
				poster: {
					src: "/assets/images/moments/bilibili-BV13RMn6vEmE.webp",
					alt: "纯爱已经变成了一种小众的性癖：视频封面",
					altEn: "Video cover: Pure love has become a niche kink",
				},
			},
		},
		{
			id: "bilibili-BV1KJkvzvEfP",
			date: "2026-12-02",
			content:
				"哇，这个开发很有意思呀！！这玩意只要不拿来看短剧（什么纯傻B玩意...），未来的空间还是很大的呀...很期待和Agent联动开发了",
			contentEn:
				"Wow, this is such an interesting thing to build!! As long as people don’t just use it to watch short dramas (what a load of crap…), there’s a lot of room for it to grow… I’m really looking forward to building with it and agents.",
			contentParts: [
				{
					text: "哇，这个开发很有意思呀！！这玩意只要不拿来看短剧（什么纯傻B玩意...），未来的空间还是很大的呀...很期待和Agent联动开发了",
					textEn:
						"Wow, this is such an interesting thing to build!! As long as people don’t just use it to watch short dramas (what a load of crap…), there’s a lot of room for it to grow… I’m really looking forward to building with it and agents.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sitting down",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1KJkvzvEfP/",
				title: "PICO Space Pro上手体验：VR头显的终极答案？",
				titleEn: "PICO Space Pro hands-on: the ultimate VR headset?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1KJkvzvEfP.webp",
					alt: "PICO Space Pro上手体验：VR头显的终极答案？：视频封面",
					altEn:
						"Video cover: PICO Space Pro hands-on: the ultimate VR headset?",
				},
			},
		},
		{
			id: "clear-sky-lighthouse-dec02",
			date: "2026-12-02T22:58:00+08:00",
			content: "愿天空澄澈，灯塔长明...",
			contentEn: "May the sky stay clear and the lighthouse shine on...",
		},
		{
			id: "bilibili-BV1UDyoz6EoM",
			date: "2026-12-02T21:00:00+08:00",
			content: "确实是这样的……但也确实是我难以控制的呀……唉",
			contentEn:
				"It really is like that…… but I really can’t help it either…… sigh.",
			contentParts: [
				{
					text: "确实是这样的……但也确实是我难以控制的呀……唉",
					textEn:
						"It really is like that…… but I really can’t help it either…… sigh.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1UDyoz6EoM/",
				title: "不是他好，是你的喜欢给他加了滤镜",
				titleEn: "It’s your affection that makes him look so good",
				poster: {
					src: "/assets/images/moments/bilibili-BV1UDyoz6EoM.webp",
					alt: "不是他好，是你的喜欢给他加了滤镜：视频封面",
					altEn: "Video cover: It’s your affection that makes him look so good",
				},
			},
		},
		{
			id: "bilibili-BV1YZ1AzFEEh",
			date: "2026-12-02T21:00:00+08:00",
			content: "这题对vibe coder很有教育意义",
			contentEn: "Every vibe coder could learn something from this one.",
			contentParts: [
				{
					text: "这题对vibe coder很有教育意义",
					textEn: "Every vibe coder could learn something from this one.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-174f78bd569805a883dc738e3cb8492c5d5526d7.webp",
						alt: "[鸣潮·致予新世界动态表情包_知道啦~]",
						altEn: "Got it",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1YZ1AzFEEh/",
				title: "许愿式编程为什么会失败？",
				titleEn: "Why wish-driven programming fails",
				poster: {
					src: "/assets/images/moments/bilibili-BV1YZ1AzFEEh.webp",
					alt: "许愿式编程为什么会失败？：视频封面",
					altEn: "Video cover: Why wish-driven programming fails",
				},
			},
		},
		{
			id: "bilibili-BV1Hc1tzLEiM",
			date: "2026-12-02T21:00:00+08:00",
			content: "这期我是真的炸绷了……我大抵是看KPI看魔了",
			contentEn:
				"I actually lost it at this one…… I must have been staring at KPIs for too long.",
			contentParts: [
				{
					text: "这期我是真的炸绷了……我大抵是看KPI看魔了",
					textEn:
						"I actually lost it at this one…… I must have been staring at KPIs for too long.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1Hc1tzLEiM/",
				title: "OA争霸总决赛宣传片：浪花淘尽，唯GPT不倒",
				titleEn:
					"OA finals trailer: The waves sweep everything away, but GPT stands",
				poster: {
					src: "/assets/images/moments/bilibili-BV1Hc1tzLEiM.webp",
					alt: "OA争霸总决赛宣传片：浪花淘尽，唯GPT不倒：视频封面",
					altEn:
						"Video cover: OA finals trailer: The waves sweep everything away, but GPT stands",
				},
			},
		},
		{
			id: "bilibili-BV1zX1uzoELB",
			date: "2026-12-02T21:00:00+08:00",
			content:
				"容易破碎的真相，无需告诉，不容易破碎的真相，无需告诉，容易而不容易破碎的真相，要告诉。\n以无知而言，是看对方何等无知，如果对方无知浅薄，很快就会自己清醒，如果无知深刻，你说了也改变不了，在二者之间，就要告知了，早一步告知就早一步止损，因为单靠自己是清醒不过来的。",
			contentEn:
				"If the truth is easy to shatter, there’s no need to tell it. If it’s hard to shatter, there’s no need either. If it’s somewhere in between, you should tell it.\nAs for ignorance, it depends on how little the other person knows. If it’s only skin-deep, they’ll soon figure it out. If it runs deep, nothing you say will change their mind. In between, you should say something. The sooner they know, the sooner they can cut their losses, because they won’t see it on their own.",
			contentParts: [
				{
					text: "容易破碎的真相，无需告诉，不容易破碎的真相，无需告诉，容易而不容易破碎的真相，要告诉。\n以无知而言，是看对方何等无知，如果对方无知浅薄，很快就会自己清醒，如果无知深刻，你说了也改变不了，在二者之间，就要告知了，早一步告知就早一步止损，因为单靠自己是清醒不过来的。",
					textEn:
						"If the truth is easy to shatter, there’s no need to tell it. If it’s hard to shatter, there’s no need either. If it’s somewhere in between, you should tell it.\nAs for ignorance, it depends on how little the other person knows. If it’s only skin-deep, they’ll soon figure it out. If it runs deep, nothing you say will change their mind. In between, you should say something. The sooner they know, the sooner they can cut their losses, because they won’t see it on their own.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1zX1uzoELB/",
				title: "如果一个人的幸福建立在自己的无知上，你有权告诉他真相吗？",
				titleEn:
					"If someone’s happiness depends on their own ignorance, do you have the right to tell them the truth?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1zX1uzoELB.webp",
					alt: "如果一个人的幸福建立在自己的无知上，你有权告诉他真相吗？：视频封面",
					altEn:
						"Video cover: If someone’s happiness depends on their own ignorance, do you have the right to tell them the truth?",
				},
			},
		},
		{
			id: "bilibili-BV11DWX6HEXF",
			date: "2026-12-02T20:00:00+08:00",
			content: "哪个猪头写的玩意？看完感觉生理不适的来了……",
			contentEn:
				"What idiot wrote this? I felt physically sick after finishing it……",
			contentParts: [
				{
					text: "哪个猪头写的玩意？",
					textEn: "What idiot wrote this?",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					text: "看完感觉生理不适的来了……",
					textEn: "I felt physically sick after finishing it……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "So strange...",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "So strange...",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV11DWX6HEXF/",
				title: "《麦穗与羊》  《死在17岁的你》  贴吧原文  作者：羊馍干",
				titleEn:
					"Ears of Wheat and Sheep · You Who Died at Seventeen — Original Tieba post by 羊馍干",
				poster: {
					src: "/assets/images/moments/bilibili-BV11DWX6HEXF.webp",
					alt: "《麦穗与羊》  《死在17岁的你》  贴吧原文  作者：羊馍干：视频封面",
					altEn:
						"Video cover: Ears of Wheat and Sheep · You Who Died at Seventeen — Original Tieba post by 羊馍干",
				},
			},
		},
		{
			id: "bilibili-BV1uh1rzAEs2",
			date: "2026-12-02T19:00:00+08:00",
			content:
				"已经可以死一死了，这种东西...看着感觉恶心依旧情绪价值，依旧我接受≠我同意🤣🤣🤣到底是谁炒起来的？真该枪毙……",
			contentEn:
				"This can just curl up and die. Looking at this stuff makes me sick. Emotional value again. As ever, accepting it ≠ agreeing with it 🤣🤣🤣 Who on earth hyped this up? They ought to be shot……",
			contentParts: [
				{
					text: "已经可以死一死了，这种东西...看着感觉恶心",
					textEn:
						"This can just curl up and die. Looking at this stuff makes me sick.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believe that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believe that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believe that?",
					},
				},
				{
					text: "依旧情绪价值，依旧我接受≠我同意🤣🤣🤣",
					textEn:
						"Emotional value again. As ever, accepting it ≠ agreeing with it 🤣🤣🤣",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					text: "到底是谁炒起来的？真该枪毙……",
					textEn: "Who on earth hyped this up? They ought to be shot……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1uh1rzAEs2/",
				title: "【IPN】4分，《水桶草莓蛋糕》评测：我！就！知！道！",
				titleEn:
					"[IPN] Four points: reviewing the bucket of strawberry cake. I! Knew! It!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1uh1rzAEs2.webp",
					alt: "【IPN】4分，《水桶草莓蛋糕》评测：我！就！知！道！：视频封面",
					altEn:
						"Video cover: [IPN] Four points: reviewing the bucket of strawberry cake. I! Knew! It!",
				},
			},
		},
		{
			id: "how-long-can-i-stay-dec02",
			date: "2026-12-02T17:00:00+08:00",
			content:
				"我能陪你多久？\n一秒？那我可以捏一下你的脸\n一分钟？那就我们可以短暂的抱抱\n一刻钟？那我们可以去散步聊天\n一小时？那我们可以一起吃顿好的\n一天？那我可以陪你去玩一天，去游乐园，去水族馆，去电影院\n一个月？可以租个属于我们的小家，我们可以一起养花，一起做饭，一起在晚上说悄悄话\n一年？我会给你一个特别的礼物，你一直想要的那个礼物\n一辈子？对不起……我好像又开始说胡话了",
			contentEn:
				"How long can I stay with you?\nA second? Then I can give your cheek a squeeze.\nA minute? Then we can have a quick hug.\nA quarter of an hour? Then we can take a walk and talk.\nAn hour? Then we can have a nice meal together.\nA day? I can spend the whole day with you at the amusement park, the aquarium, the movies.\nA month? We could rent a little place of our own, grow flowers, cook together, and whisper to each other at night.\nA year? I’d give you a special present, the one you’ve always wanted.\nA lifetime? Sorry…… I think I’m talking nonsense again.",
			contentParts: [
				{
					text: "我能陪你多久？\n一秒？那我可以捏一下你的脸\n一分钟？那就我们可以短暂的抱抱\n一刻钟？那我们可以去散步聊天\n一小时？那我们可以一起吃顿好的\n一天？那我可以陪你去玩一天，去游乐园，去水族馆，去电影院\n一个月？可以租个属于我们的小家，我们可以一起养花，一起做饭，一起在晚上说悄悄话\n一年？我会给你一个特别的礼物，你一直想要的那个礼物\n一辈子？对不起……我好像又开始说胡话了",
					textEn:
						"How long can I stay with you?\nA second? Then I can give your cheek a squeeze.\nA minute? Then we can have a quick hug.\nA quarter of an hour? Then we can take a walk and talk.\nAn hour? Then we can have a nice meal together.\nA day? I can spend the whole day with you at the amusement park, the aquarium, the movies.\nA month? We could rent a little place of our own, grow flowers, cook together, and whisper to each other at night.\nA year? I’d give you a special present, the one you’ve always wanted.\nA lifetime? Sorry…… I think I’m talking nonsense again.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
		},
		{
			id: "bilibili-BV1cPx461EXA",
			date: "2026-12-02T15:00:00+08:00",
			content:
				"说的对呀，没有什么是真正的主线任务……地球Online虚假的任务是结婚，而真实的任务是学会爱。虚假的任务是成功，而真实的任务是获得属于我的幸福……",
			contentEn:
				"Exactly. There’s no such thing as a real main quest…… In Earth Online, the fake quest is to get married. The real quest is learning how to love. The fake quest is to succeed. The real one is finding happiness that’s mine……",
			contentParts: [
				{
					text: "说的对呀，没有什么是真正的主线任务……",
					textEn: "Exactly. There’s no such thing as a real main quest……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					text: "地球Online虚假的任务是结婚，而真实的任务是学会爱。",
					textEn:
						"In Earth Online, the fake quest is to get married. The real quest is learning how to love.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					text: "虚假的任务是成功，而真实的任务是获得属于我的幸福……",
					textEn:
						"The fake quest is to succeed. The real one is finding happiness that’s mine……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1cPx461EXA/",
				title: "人生主线应该是怎么样的呢？",
				titleEn: "What is the main quest in life supposed to look like?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1cPx461EXA.webp",
					alt: "人生主线应该是怎么样的呢？：视频封面",
					altEn:
						"Video cover: What is the main quest in life supposed to look like?",
				},
			},
		},
		{
			id: "bilibili-BV12MsS67EA5",
			date: "2026-12-02T11:00:00+08:00",
			content: "我喜欢这个…！！！😘",
			contentEn: "I love this one…!!! 😘",
			contentParts: [
				{
					text: "我喜欢这个…！！！😘",
					textEn: "I love this one…!!! 😘",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV12MsS67EA5/",
				title: "美瞳滑片meme（语文版）",
				titleEn: "The sliding contact lens meme (Chinese class edition)",
				poster: {
					src: "/assets/images/moments/bilibili-BV12MsS67EA5.webp",
					alt: "美瞳滑片meme（语文版）：视频封面",
					altEn:
						"Video cover: The sliding contact lens meme (Chinese class edition)",
				},
			},
		},
		{
			id: "bilibili-BV1deHg6LEMT",
			date: "2026-12-02T00:00:00+08:00",
			content:
				"ber，怎么又刷到一个…但依然是肯定的…我说的是真正的爱，那肯定遗憾的，你要单说是小头那我懒得说…虽然说能遇见已经是幸事了…唉…或许很难再找到…？",
			contentEn:
				"Bruh, how did I land on another one… But my answer’s still yes… I mean real love. Of course I’d regret it. If you just mean thinking with your dick, I can’t be bothered… Even getting to meet them was already a blessing… Sigh… maybe that’s hard to find again…?",
			contentParts: [
				{
					text: "ber，怎么又刷到一个…",
					textEn: "Bruh, how did I land on another one…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					text: "但依然是肯定的…我说的是真正的爱，那肯定遗憾的，你要单说是小头那我懒得说…",
					textEn:
						"But my answer’s still yes… I mean real love. Of course I’d regret it. If you just mean thinking with your dick, I can’t be bothered…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					text: "虽然说能遇见已经是幸事了…",
					textEn: "Even getting to meet them was already a blessing…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					text: "唉…或许很难再找到…？",
					textEn: "Sigh… maybe that’s hard to find again…?",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "So strange...",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1deHg6LEMT/",
				title: "不能娶或嫁自己爱的人真的是一件遗憾的事吗",
				titleEn:
					"Is it really a regret to miss out on marrying the person you love?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1deHg6LEMT.webp",
					alt: "不能娶或嫁自己爱的人真的是一件遗憾的事吗：视频封面",
					altEn:
						"Video cover: Is it really a regret to miss out on marrying the person you love?",
				},
			},
		},
		{
			id: "bilibili-BV1SWY16FEtZ",
			date: "2026-12-02T00:00:00+08:00",
			content:
				"唉。是。非常非常的遗憾……但是放心，如果遇不见下一个自己爱和喜欢的人，就单身一辈子了…毕竟...这么多年都已经过去了…我是INFJ真的很长情吧……真的很难淡下去呀",
			contentEn:
				"Sigh. Yes. I regret it very, very much…… But don’t worry. If I never meet anyone else I love and like, I’ll stay single for life… After all... all these years have already gone by… I’m an INFJ. I really do stay in love for a long time, don’t I…… It’s so hard for those feelings to fade.",
			contentParts: [
				{
					text: "唉。是。非常非常的遗憾……",
					textEn: "Sigh. Yes. I regret it very, very much……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					text: "但是放心，如果遇不见下一个自己爱和喜欢的人，就单身一辈子了…毕竟...这么多年都已经过去了…",
					textEn:
						"But don’t worry. If I never meet anyone else I love and like, I’ll stay single for life… After all... all these years have already gone by…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-56f703b8c38b9aeab668338e64e88e7b16175239.webp",
						alt: "[鸣潮·致予新世界动态表情包_认真]",
						altEn: "Taking this seriously",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					text: "我是INFJ真的很长情吧……真的很难淡下去呀",
					textEn:
						"I’m an INFJ. I really do stay in love for a long time, don’t I…… It’s so hard for those feelings to fade.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9533d4d827199227a205247bf7b9526ea8ae7de2.webp",
						alt: "[鸣潮·致予新世界动态表情包_摸摸头]",
						altEn: "Head pats",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1SWY16FEtZ/",
				title: "不能娶或嫁自己爱的人真的是一件遗憾的事情吗？",
				titleEn:
					"Is it really something to regret if you can’t marry the person you love?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1SWY16FEtZ.webp",
					alt: "不能娶或嫁自己爱的人真的是一件遗憾的事情吗？：视频封面",
					altEn:
						"Video cover: Is it really something to regret if you can’t marry the person you love?",
				},
			},
		},
		{
			id: "first-love-dec01",
			date: "2026-12-01T23:00:00+08:00",
			content:
				"唉…\n\n多么期盼……这两人会是同一个人呀……真的很希望呢……但是现在看来，FIRST LOVE真的很难得呀……",
			contentEn:
				"Sigh…\n\nHow I wish…… those two could be the same person…… I really do wish that…… But looking at it now, FIRST LOVE is so rare……",
			contentParts: [
				{
					text: "唉…\n\n多么期盼……这两人会是同一个人呀……",
					textEn: "Sigh…\n\nHow I wish…… those two could be the same person……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					text: "真的很希望呢……但是现在看来，FIRST LOVE真的很难得呀……",
					textEn:
						"I really do wish that…… But looking at it now, FIRST LOVE is so rare……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/first-love-dec01.webp",
					width: 328,
					height: 560,
					fit: "contain",
					alt: "关于 First love 和 first LOVE 是否有区别的帖子，转发者分别说自己等了这句话二十多年。",
					altEn:
						"A post about the difference between First love and first LOVE, shared by two people who say they waited more than twenty years to hear it.",
				},
			],
		},
		{
			id: "bilibili-BV1PL1Lz7Enj",
			date: "2026-12-01T16:38:00+08:00",
			content:
				"是的是的呀，对的对的！！！！\n而且想和「她」一起喵…！就该这样吧…",
			contentEn:
				"Yes, yes, exactly!!!!\nAnd I want to be with “her,” meow…! That’s how it should be…",
			contentParts: [
				{
					text: "是的是的呀，对的对的！！！！",
					textEn: "Yes, yes, exactly!!!!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9dd5b961cb9a24a0e5feaeabbd8d6e6835f454fb.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_对的]",
						altEn: "Exactly",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9dd5b961cb9a24a0e5feaeabbd8d6e6835f454fb.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_对的]",
						altEn: "Exactly",
					},
				},
				{
					text: "\n而且想和「她」一起喵…！",
					textEn: "\nAnd I want to be with “her,” meow…!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0d607209dee106aa4df6904c11ac3cdd9d70c26f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_捏捏]",
						altEn: "Squish",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0d607209dee106aa4df6904c11ac3cdd9d70c26f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_捏捏]",
						altEn: "Squish",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-a804626ec96a1fad2bbd0cd0f3010d34ab6299bd.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_哼]",
						altEn: "Hmph",
					},
				},
				{
					text: "就该这样吧…",
					textEn: "That’s how it should be…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-be882665ddea29ce845459f160fbc988aa8609be.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_大手]",
						altEn: "Big hands",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1PL1Lz7Enj/",
				title: "这个时代我们需要有深度的交流",
				titleEn: "We need deeper conversations in this day and age",
				poster: {
					src: "/assets/images/moments/bilibili-BV1PL1Lz7Enj.webp",
					alt: "这个时代我们需要有深度的交流：视频封面",
					altEn:
						"Video cover: We need deeper conversations in this day and age",
				},
			},
		},
		{
			id: "bluebird-dec01",
			date: "2026-12-01T10:01:17+08:00",
			content:
				"晓镜但愁云鬓改，夜吟应觉月光寒.\n蓬山此去无多路，青鸟殷勤为探看...\n\n唉...",
			contentEn:
				"At dawn before the mirror, you worry your dark hair has changed. Reciting verses at night, you must feel how cold the moonlight is.\nMount Peng is only a little way from here. Dear bluebird, please go and see how she fares...\n\nAh...",
		},
		{
			id: "bilibili-BV14L1MzPEjY",
			date: "2026-12-01T09:46:00+08:00",
			content: "我真的怕了...",
			contentEn: "I’m actually scared now...",
			contentParts: [
				{
					text: "我真的怕了...",
					textEn: "I’m actually scared now...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV14L1MzPEjY/",
				title: "dsh插件-肥鱼月经？！肥鱼内分泌系统",
				titleEn:
					"dsh plugin: The big fish gets a period?! An endocrine system for the big fish",
				poster: {
					src: "/assets/images/moments/bilibili-BV14L1MzPEjY.webp",
					alt: "dsh插件-肥鱼月经？！肥鱼内分泌系统：视频封面",
					altEn:
						"Video cover: dsh plugin: The big fish gets a period?! An endocrine system for the big fish",
				},
			},
		},
		{
			id: "bilibili-dec01-friends-and-crush",
			date: "2026-12-01T09:17:00+08:00",
			content: "别说了呢...\n\n有个朋友破防了...",
			contentEn: "Oh, stop...\n\nA friend took that personally...",
			images: [
				{
					fit: "contain",
					width: 540,
					height: 346,
					src: "/assets/images/moments/bilibili-dec01-friends-and-crush.webp",
					alt: "顾的Idea（@KyoTA97）的帖子截图：对朋友、同学、网友、路人说「宝宝怎么啦」，对喜欢的人说「兄弟你咋了」",
					altEn:
						"Screenshot of a post by 顾的Idea (@KyoTA97): “Baby, what’s wrong?” to friends, classmates, people online, and strangers. “Bro, what’s up?” to the person you like.",
				},
			],
			contentParts: [
				{
					text: "别说了呢...\n\n有个朋友破防了...",
					textEn: "Oh, stop...\n\nA friend took that personally...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
		},
		{
			id: "bilibili-dec01-character-traits",
			date: "2026-12-01T09:16:00+08:00",
			content: "我长这样呢喵～\n\n唯一的缺点是性别不对......",
			contentEn:
				"This is what I look like, meow~\n\nThe only thing is, the gender is wrong......",
			images: [
				{
					fit: "contain",
					width: 303,
					height: 422,
					src: "/assets/images/moments/bilibili-dec01-character-traits.webp",
					alt: "灰度角色插画，旁边标着宅、心软、社恐、敏感脆弱、玻璃心、纯爱、懒、爱吃醋、处女座、熬夜、爱玩抽象",
					altEn:
						"Grayscale character illustration surrounded by labels: homebody, tenderhearted, socially anxious, sensitive, easily hurt, pure love, lazy, easily jealous, Virgo, night owl, and fond of absurd humor.",
				},
			],
			contentParts: [
				{
					text: "我长这样呢喵～\n\n唯一的缺点是性别不对......",
					textEn:
						"This is what I look like, meow~\n\nThe only thing is, the gender is wrong......",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
			],
		},
		{
			id: "forever-in-this-moment-nov30",
			date: "2026-11-30T20:00:00+08:00",
			content:
				"永远是多远呢\n\n没有刻度可以丈量它。\n\n但你可以从这些缝隙里瞥见它的影子——\n\n一个冬天过去，你还记得那天傍晚的光。 一个人走了很久，回头时那人还在原地。 一句话说了千万遍，第千万零一遍仍然心跳。\n也许永远不是距离， 是某一刻足够深， 深到之后所有的日子， 都只是在慢慢浮出水面。\n\n所以永远有多远呢？\n大概，就是认真说出它时，那一刻的长度。\n\n“永远不是一段时间，而是一种决定。”\n如果你向外求索，去丈量时间、承诺和宇宙，它远不可及，虚无缥缈。 如果你向内求索，去感知爱、体验生命、把握当下，它其实就在你的心里，此刻正握在你的手中。\n\n正如泰戈尔所说：“如果你因失去了太阳而流泪，那么你也将失去群星了。”\n\n永远不在未来，永远在此刻。",
			contentEn:
				"How far away is forever?\n\nThere’s no scale that can measure it.\n\nBut through these little gaps, you can glimpse its shadow—\n\nA winter goes by, and you still remember the light that evening. Someone walks a long way, looks back, and finds the other person still there. You say the same words ten million times, and your heart still races on the next.\nMaybe forever has to do with a moment so deep that all the days that follow are only slowly rising to the surface.\n\nSo how far away is forever?\nAbout as long as the moment when you say it and mean it.\n\n“Forever isn’t a length of time. It’s a decision.”\nLook outward and try to measure time, promises, and the universe, and it seems impossibly far away, barely real. Look inward, feel love, experience life, and hold on to the present, and you’ll find it in your heart, right here in your hands.\n\nAs Tagore wrote, “If you shed tears when you miss the sun, you also miss the stars.”\n\nForever is here, in this moment.",
		},
		{
			id: "bilibili-BV1dVs86GEix",
			date: "2026-11-30T18:57:00+08:00",
			content: "真的炸绷了...",
			contentEn: "I seriously lost it...",
			contentParts: [
				{
					text: "真的炸绷了...",
					textEn: "I seriously lost it...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1dVs86GEix/",
				title: "100只邦布vs新娘阿花",
				titleEn: "100 Bangboo vs. Bride Ahua",
				poster: {
					src: "/assets/images/moments/bilibili-BV1dVs86GEix.webp",
					alt: "100只邦布vs新娘阿花：视频封面",
					altEn: "Video cover: 100 Bangboo vs. Bride Ahua",
				},
			},
		},
		{
			id: "bilibili-BV1e51xzZEvc",
			date: "2026-11-29T20:08:00+08:00",
			content: "这期有亿点可爱了喵......",
			contentEn: "This one is a tiny bit too cute, meow......",
			contentParts: [
				{
					text: "这期有亿点可爱了喵......",
					textEn: "This one is a tiny bit too cute, meow......",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1e51xzZEvc/",
				title: "回家晚了一点，把小睦和大肥鱼饿坏了",
				titleEn:
					"I got home a little late and left Little Mutsumi and the big fish starving",
				poster: {
					src: "/assets/images/moments/bilibili-BV1e51xzZEvc.webp",
					alt: "回家晚了一点，把小睦和大肥鱼饿坏了：视频封面",
					altEn:
						"Video cover: I got home a little late and left Little Mutsumi and the big fish starving",
				},
			},
		},
		{
			id: "bilibili-BV1gW1NzwEuF",
			date: "2026-11-29T20:07:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1gW1NzwEuF/",
				title: "你走到哪，ta都在",
				titleEn: "Wherever you go, they’re there",
				poster: {
					src: "/assets/images/moments/bilibili-BV1gW1NzwEuF.webp",
					alt: "你走到哪，ta都在：视频封面",
					altEn: "Video cover: Wherever you go, they’re there",
				},
			},
		},
		{
			id: "bilibili-BV1dF4e6sEDG",
			date: "2026-11-29T20:06:00+08:00",
			content: "坏菜了...这期有点真实...",
			contentEn: "Oh no... this one hits a little too close to home...",
			contentParts: [
				{
					text: "坏菜了...这期有点真实...",
					textEn: "Oh no... this one hits a little too close to home...",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1dF4e6sEDG/",
				title: "远离vibe coding",
				titleEn: "Stay away from vibe coding",
				poster: {
					src: "/assets/images/moments/bilibili-BV1dF4e6sEDG.webp",
					alt: "远离vibe coding：视频封面",
					altEn: "Video cover: Stay away from vibe coding",
				},
			},
		},
		{
			id: "bilibili-BV1U5yozNEFb",
			date: "2026-11-29T20:05:00+08:00",
			content: "新艾利都，永不落幕！！",
			contentEn: "The curtain never falls on New Eridu!!",
			contentParts: [
				{
					text: "新艾利都，永不落幕！！",
					textEn: "The curtain never falls on New Eridu!!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1U5yozNEFb/",
				title: "ZTALK | 挽昼设计幕后",
				titleEn: "ZTALK | Behind the Design of The Daybreak Trio",
				poster: {
					src: "/assets/images/moments/bilibili-BV1U5yozNEFb.webp",
					alt: "ZTALK | 挽昼设计幕后：视频封面",
					altEn: "Video cover: ZTALK | Behind the Design of The Daybreak Trio",
				},
			},
		},
		{
			id: "bilibili-BV1Trs363ET6",
			date: "2026-11-29T20:04:00+08:00",
			content: "开口跪",
			contentEn: "I was sold from the first note",
			contentParts: [
				{
					text: "开口跪",
					textEn: "I was sold from the first note",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1Trs363ET6/",
				title: "用美式乡村讲中国故事（二）",
				titleEn:
					"Telling Chinese stories through American country music (Part 2)",
				poster: {
					src: "/assets/images/moments/bilibili-BV1Trs363ET6.webp",
					alt: "用美式乡村讲中国故事（二）：视频封面",
					altEn:
						"Video cover: Telling Chinese stories through American country music (Part 2)",
				},
			},
		},
		{
			id: "bilibili-BV1SQ1JzMEGV",
			date: "2026-11-29T20:03:00+08:00",
			content: "这期是真的学到位了......",
			contentEn: "I really learned something from this one......",
			contentParts: [
				{
					text: "这期是真的学到位了......",
					textEn: "I really learned something from this one......",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1SQ1JzMEGV/",
				title: "难道没人觉得线粒体和叶绿体很好磕吗？",
				titleEn: "Does nobody else ship mitochondria and chloroplasts?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1SQ1JzMEGV.webp",
					alt: "难道没人觉得线粒体和叶绿体很好磕吗？：视频封面",
					altEn:
						"Video cover: Does nobody else ship mitochondria and chloroplasts?",
				},
			},
		},
		{
			id: "bilibili-BV1ZwgZ6pEXW",
			date: "2026-11-29T20:02:00+08:00",
			content: "这是真的释怀了哈哈哈🤣🤣",
			contentEn: "I really did make peace with it, hahaha 🤣🤣",
			contentParts: [
				{
					text: "这是真的释怀了哈哈哈🤣🤣",
					textEn: "I really did make peace with it, hahaha 🤣🤣",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It's okay",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-24c33336039bba61196b67841fdf0de4b08fe569.webp",
						alt: "[鸣潮·致予新世界动态表情包_没事哒~]",
						altEn: "It's okay",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ZwgZ6pEXW/",
				title: "刀工tv仇人看了都释怀了",
				titleEn:
					"Even Daogong TV’s enemies would make peace after watching this",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ZwgZ6pEXW.webp",
					alt: "刀工tv仇人看了都释怀了：视频封面",
					altEn:
						"Video cover: Even Daogong TV’s enemies would make peace after watching this",
				},
			},
		},
		{
			id: "bilibili-BV1mR1JzKES7",
			date: "2026-11-29T20:01:00+08:00",
			content: "呜呜呜呜......",
			contentEn: "Sob sob sob......",
			contentParts: [
				{
					text: "呜呜呜呜......",
					textEn: "Sob sob sob......",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1mR1JzKES7/",
				title: "“我们一定会结婚的，对吗？” “一定会的”",
				titleEn: "“We’re going to get married, right?” “Of course we are.”",
				poster: {
					src: "/assets/images/moments/bilibili-BV1mR1JzKES7.webp",
					alt: "“我们一定会结婚的，对吗？” “一定会的”：视频封面",
					altEn:
						"Video cover: “We’re going to get married, right?” “Of course we are.”",
				},
			},
		},
		{
			id: "bilibili-BV1jZ1EzLEVa",
			date: "2026-11-29T20:00:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1jZ1EzLEVa/",
				title: "【鸣潮】根本没有这样的婚礼",
				titleEn: "【Wuthering Waves】There’s no wedding like this",
				poster: {
					src: "/assets/images/moments/bilibili-BV1jZ1EzLEVa.webp",
					alt: "【鸣潮】根本没有这样的婚礼：视频封面",
					altEn: "Video cover: 【Wuthering Waves】There’s no wedding like this",
				},
			},
		},
		{
			id: "bilibili-BV1e7ygz2EUg",
			date: "2026-11-29T19:59:00+08:00",
			content: "",
			contentEn: "",
			contentParts: [
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1e7ygz2EUg/",
				title: "大家无聊的话可以去找那些比较缺爱的人聊天",
				titleEn:
					"If you’re bored, go chat with someone who could use a little love",
				poster: {
					src: "/assets/images/moments/bilibili-BV1e7ygz2EUg.webp",
					alt: "大家无聊的话可以去找那些比较缺爱的人聊天：视频封面",
					altEn:
						"Video cover: If you’re bored, go chat with someone who could use a little love",
				},
			},
		},
		{
			id: "siri-to-ai-nov29",
			date: "2026-11-24T12:31:46+08:00",
			content:
				"第一次感到时代水流是那样的湍急，我第一次和AI对话是2011年左右，幼儿园时期，抱着对于我来说很庞大的ipad一次又一次长按圆形Home键，召唤很笨很笨的Siri，祂几乎无法回答我任何问题，一直到我问祂：“你一天刷几次牙？” 我记忆里是有一段拙劣电杂的笑声的，然后Siri说，祂一天要刷三次牙，这样可以保证牙齿健康。\n我跑去刷牙。\n\nAI是没有牙齿的，十五年后，Gemini、Claude在我少于29字的指令下对我的论文同时进行了语法，格式，纠错，以及生成了一张完美无缺的替代图的时刻，GPT在寥寥数字的提示词下，帮我完成了整套后端开发流程，帮我做完了困扰很久的项目任务。\n我感觉一口母虎的利齿叼住我后颈，十五年，祂的牙已经刷了一万五千多次......\n\n我们应当何去何从...??",
			contentEn:
				"It was the first time I felt how fast the current of the times could run. I first spoke to AI around 2011, when I was in kindergarten. I held an iPad that felt huge in my arms and pressed and held the round Home button over and over to summon a very, very dim Siri. It could hardly answer any of my questions until I asked, “How many times a day do you brush your teeth?” I remember a crackly electronic laugh. Then Siri said it brushed its teeth three times a day to keep them healthy.\nI ran off to brush my teeth.\n\nAI has no teeth. Fifteen years later, given an instruction fewer than 29 characters long, Gemini and Claude handled grammar, formatting, and corrections in my paper and produced a flawless replacement figure. With a prompt of just a few words, GPT helped me through an entire backend development workflow and finished a project task that had been troubling me for a long time.\nI felt the sharp teeth of a tigress close around the back of my neck. Fifteen years, and it had already brushed its teeth more than fifteen thousand times......\n\nWhere do we go from here...??",
		},
		{
			id: "androgyny-and-care-nov27",
			date: "2026-11-27T21:44:08+11:00",
			content:
				"阅读时碰到了 androgynous 这个词，查了一下是“雌雄同体”的意思。\n\n想到最近经常刷到的关于雌雄同体高级人类的解释。它指的是一个人突破了单一的性别特质，既具备坚毅、果断与边界感，又兼具细腻、敏锐与高共情，是一种极度成熟、内核自洽的人格。\n\n又联系到原生家庭中关于缺爱的表述，留守儿童和单亲家庭往往多发。因为抚养者通常是单一的（只有父性或母性甚至都无），必然伴随某种特质的缺位。\n\n于是脑子里突然冒出一个问题：\n如果是由这样一个兼具两性优质特质，且能提供高度情感支持的“高级人类”独立抚养长大，小孩依旧会产生那种缺爱感吗？",
			contentEn:
				"I came across the word “androgynous” while reading. I looked it up and found that it means combining masculine and feminine qualities.\n\nIt reminded me of something I keep seeing online about the “highly evolved androgynous person.” The idea is that someone grows beyond the traits assigned to one gender. They can be resilient, decisive, and good at setting boundaries while also being perceptive, sensitive, and empathetic. The posts describe it as a deeply mature personality at ease with itself.\n\nThat made me think of how people talk about feeling unloved growing up, especially among children whose parents have moved away for work or who live in single-parent households. In that account there may be only one caregiver providing one kind of care, paternal or maternal, or neither, so some qualities are assumed to be missing.\n\nThen a question came to mind:\nIf a child were raised by just one of these “highly evolved” people, who combined the best traits associated with both genders and offered plenty of emotional support, would the child still grow up feeling that kind of absence of love?",
		},
		{
			id: "time-spent-on-computing-nov27",
			date: "2026-11-27T18:32:12+11:00",
			content:
				"我很庆幸，在最压抑、最内卷的大学时代，我大二就已经摆脱了应试教育的束缚，没有活成千篇一律的样子。\n\n我到现在还记得，第一次做出一个前端抽象语法树，接上现成的后端，最后成功跑通了一个可以算加减乘除的计算器时，我激动得不行。\n\n现在回头看，我甚至已经记不清当时到底做过哪些实验，只模糊记得一些课程编号：15-445、15-213、CS144这些？很奇怪，这些编号当年我几乎可以脱口而出。那时候可以和网友和朋友们聊B+树，聊缓冲池，聊异步调度；也会很认真地用调试工具一行一行地找程序漏洞。\n\n但后来去做人工智能，这些东西几乎全忘了。现在再碰到一个项目跑不通，第一反应就是把报错和代码一起扔给AI，甚至都让AI智能体来接管任务了。\n\n我也经常会想，如果我大一、大二的时候就进实验室做科研，会不会现在完全是另一条路。也许我能早几年开始写论文，早几年知道基准测试、消融实验、截止日期是怎么回事。\n\n那些知识没有帮我提高绩点，没有直接变成论文，也没有决定我后来做什么方向。但如果再回到大一，我还是会去看那些书，还是会去写那些注定会被我忘掉的代码。\n\n因为人生的长远轨迹实在太长了，选择很多，回报又太少太慢。大家根本不知道一件事会不会在五年十年以后真正影响你的轨迹。所以人在很年轻的时候，本来就需要一些探索。\n\n我第一次发现，原来我真的会因为想弄懂一个东西而废寝忘食。没有考试，没有绩点，没有死线。我喜欢那些系统的严谨，喜欢一个巨大的系统最后可以被拆成一个又一个明确的机制，再一点一点拼起来。\n\n我第一次真正觉得：原来我是真的喜欢计算机。\n\n真正留下来的，不是B+树具体怎么分裂，是你知道自己曾经真的因为“想搞明白一个问题”而坐在那里一整天；知道自己不是只能靠绩点、论文、录用通知才能驱动。这些东西会变成一个人的一部分。我至少想知道自己最后要成为一个什么样的人。人总不能最后只剩一张纸，写满酒色财气、功名利禄。至少应该有一些东西，是自己真正喜欢过、认真相信过，也愿意为它浪费过时间的。",
			contentEn:
				"I’m glad that in the most stifling and competitive years of college, I’d already shaken off the grip of exam-driven education by my sophomore year. I didn’t end up living the same life as everyone else.\n\nI still remember how excited I was the first time I built a front end around an abstract syntax tree, hooked it up to an existing back end, and got a calculator working that could add, subtract, multiply, and divide.\n\nLooking back, I can hardly remember which labs I did. I vaguely remember course numbers like 15-445, 15-213, and CS144. It’s odd to think I could rattle those off without a pause back then. I used to talk with friends online and off about B+ trees, buffer pools, and asynchronous scheduling. I’d also sit with a debugger and go through the program line by line looking for bugs.\n\nThen I went into AI and forgot almost all of it. Now when a project won’t run, my first instinct is to give the error and the code to AI. Sometimes I let an agent take over the task entirely.\n\nI often wonder whether I’d be on a completely different path if I’d joined a research lab in my first or second year. Maybe I’d have started writing papers earlier and learned sooner what benchmarks, ablation studies, and deadlines were all about.\n\nNone of that knowledge raised my GPA, led directly to a paper, or determined what I went on to work on. But if I could go back to my first year, I’d still read those books. I’d still write the code I was bound to forget.\n\nA life takes a long time to unfold. There are plenty of choices, and the returns are often small and slow. Nobody can really tell whether something will change your course five or ten years down the line. That’s why you need room to explore when you’re young.\n\nIt was the first time I realized I could forget to eat or sleep because I wanted to understand something. There was no exam, no GPA, no deadline. I loved the rigor of those systems and how you could break something huge into clear mechanisms and then fit them back together piece by piece.\n\nFor the first time, I thought, I really do love computing.\n\nWhat stayed with me was the knowledge that I’d once spent an entire day in that chair just because I wanted to figure something out. I knew that grades, papers, and acceptance letters weren’t the only things that could drive me. Those experiences become part of who you are. At the very least, I want to know what kind of person I’m becoming. A life has to amount to more than a sheet of paper crowded with pleasures, money, titles, and honors. There ought to be something you genuinely loved, believed in, and were willing to spend time on for its own sake.",
		},
		{
			id: "bilibili-1275280888083513369",
			date: "2026-11-27T15:01:10+08:00",
			content: "这Astra字写的这么好看…",
			contentEn: "Astra’s handwriting is so nice…",
			contentParts: [
				{
					text: "这Astra字写的这么好看…",
					textEn: "Astra’s handwriting is so nice…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1tHyBzmEYp/",
				title: "眩晕瘫坐！GPT完全手写2026年高考数学试卷，24分钟150分满分！",
				titleEn:
					"Dizzy and stunned! GPT handwrites the 2026 gaokao math paper and scores 150 out of 150 in 24 minutes",
				poster: {
					src: "/assets/images/moments/bilibili-BV1tHyBzmEYp.webp",
					alt: "眩晕瘫坐！GPT完全手写2026年高考数学试卷，24分钟150分满分！：视频封面",
					altEn:
						"Video cover: Dizzy and stunned! GPT handwrites the 2026 gaokao math paper and scores 150 out of 150 in 24 minutes",
				},
			},
		},
		{
			id: "bilibili-1275260169167568905",
			date: "2026-11-27T13:40:46+08:00",
			content: "那还说啥了，给你了孩子有这水平随便玩吧…",
			contentEn:
				"What else can I say? It’s yours.If the kid’s that good, let them play all they want…",
			contentParts: [
				{
					text: "那还说啥了，给你了",
					textEn: "What else can I say? It’s yours.",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					text: "孩子有这水平随便玩吧…",
					textEn: "If the kid’s that good, let them play all they want…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1Say5zXEeG/",
				title: "我循声守卫2📢",
				titleEn: "I’m the Clicker Guard 2 📢",
				poster: {
					src: "/assets/images/moments/bilibili-BV1Say5zXEeG.webp",
					alt: "我循声守卫2📢：视频封面",
					altEn: "Video cover: I’m the Clicker Guard 2 📢",
				},
			},
		},
		{
			id: "bilibili-1275234983466762243",
			date: "2026-11-27T12:03:02+08:00",
			content: "我不行了🤣🤣我以为这是串子比赛🤣",
			contentEn: "I can’t 🤣🤣 I thought this was a trolling contest 🤣",
			contentParts: [
				{
					text: "我不行了🤣🤣我以为这是串子比赛🤣",
					textEn: "I can’t 🤣🤣 I thought this was a trolling contest 🤣",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1wtymzvEMM/",
				title: "任正非成深圳诗词大赛主角，大部分作品都是歌颂夸赞",
				titleEn:
					"Ren Zhengfei takes center stage in Shenzhen’s poetry contest, where most entries sing his praises",
				poster: {
					src: "/assets/images/moments/bilibili-BV1wtymzvEMM.webp",
					alt: "任正非成深圳诗词大赛主角，大部分作品都是歌颂夸赞：视频封面",
					altEn:
						"Video cover: Ren Zhengfei takes center stage in Shenzhen’s poetry contest, where most entries sing his praises",
				},
			},
		},
		{
			id: "bilibili-1275234571149901826",
			date: "2026-11-27T12:01:26+08:00",
			content: "求求你教我怎么串吧",
			contentEn: "Please teach me how to troll like that",
			contentParts: [
				{
					text: "求求你教我怎么串吧",
					textEn: "Please teach me how to troll like that",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
						alt: "[鸣潮·致予新世界动态表情包_啊？]",
						altEn: "Huh?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1TtykzcE9i/",
				title: "黄仁勋实际上已经完蛋了",
				titleEn: "Jensen Huang is actually finished already",
				poster: {
					src: "/assets/images/moments/bilibili-BV1TtykzcE9i.webp",
					alt: "黄仁勋实际上已经完蛋了：视频封面",
					altEn: "Video cover: Jensen Huang is actually finished already",
				},
			},
		},
		{
			id: "bilibili-1275232187408449544",
			date: "2026-11-27T11:52:11+08:00",
			content: "真好啊……根本没有这样的生活😭😭😭😭\n我只是区罢了……",
			contentEn:
				"That sounds so nice…… There’s no life like that for me 😭😭😭😭\nI’m just bitter about it……",
			contentParts: [
				{
					text: "真好啊……根本没有这样的生活😭😭😭😭\n我只是区罢了……",
					textEn:
						"That sounds so nice…… There’s no life like that for me 😭😭😭😭\nI’m just bitter about it……",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-0677df2c369315a08477c7ae60fef9b4d179b984.webp",
						alt: "[鸣潮·致予新世界动态表情包_好奇怪...]",
						altEn: "So strange...",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1NuyDzLEEs/",
				title: "我发现两个人真的很喜欢彼此以后 会有一个特别幼稚的习惯",
				titleEn:
					"I noticed that when two people really like each other, they pick up one especially childish habit",
				poster: {
					src: "/assets/images/moments/bilibili-BV1NuyDzLEEs.webp",
					alt: "我发现两个人真的很喜欢彼此以后 会有一个特别幼稚的习惯：视频封面",
					altEn:
						"Video cover: I noticed that when two people really like each other, they pick up one especially childish habit",
				},
			},
		},
		{
			id: "bilibili-1275215295311511575",
			date: "2026-11-27T10:46:38+08:00",
			content: "笑死我了",
			contentEn: "I’m dying",
			contentParts: [
				{
					text: "笑死我了",
					textEn: "I’m dying",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1iFsg6nEsq/",
				title: "图灵奖得主：中国高校过于看重国际声望 而忽略本科教育",
				titleEn:
					"Turing Award winner: Chinese universities care too much about international prestige and neglect undergraduate education",
				poster: {
					src: "/assets/images/moments/bilibili-BV1iFsg6nEsq.webp",
					alt: "图灵奖得主：中国高校过于看重国际声望 而忽略本科教育：视频封面",
					altEn:
						"Video cover: Turing Award winner: Chinese universities care too much about international prestige and neglect undergraduate education",
				},
			},
		},
		{
			id: "bilibili-1274999924221542457",
			date: "2026-11-26T20:50:53+08:00",
			content: "笑死了",
			contentEn: "I’m dying",
			contentParts: [
				{
					text: "笑死了",
					textEn: "I’m dying",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-95f2b558212d63b1d8ff0c3d685f0b70ba368a9e.webp",
						alt: "[鸣潮·致予新世界动态表情包_打call！]",
						altEn: "Cheering",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1ahyUzHEQ9/",
				title: "当我在大学食堂绑定了KPL直播系统后...",
				titleEn:
					"I hooked up my university cafeteria to a KPL broadcast system...",
				poster: {
					src: "/assets/images/moments/bilibili-BV1ahyUzHEQ9.webp",
					alt: "当我在大学食堂绑定了KPL直播系统后...：视频封面",
					altEn:
						"Video cover: I hooked up my university cafeteria to a KPL broadcast system...",
				},
			},
		},
		{
			id: "bilibili-1274998876234842112",
			date: "2026-11-26T20:46:49+08:00",
			content: "老大嫁作商人妇…",
			contentEn: "Boss married a merchant and became his wife…",
			contentParts: [
				{
					text: "老大嫁作商人妇…",
					textEn: "Boss married a merchant and became his wife…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1whyLzVENM/",
				title: "🤓👆🏻老大我们怎么有公司社保了！",
				titleEn:
					"🤓👆🏻 Boss, since when do we have company social insurance?!",
				poster: {
					src: "/assets/images/moments/bilibili-BV1whyLzVENM.webp",
					alt: "🤓👆🏻老大我们怎么有公司社保了！：视频封面",
					altEn:
						"Video cover: 🤓👆🏻 Boss, since when do we have company social insurance?!",
				},
			},
		},
		{
			id: "bilibili-1274979849494069249",
			date: "2026-11-26T19:32:59+08:00",
			content: "TCP真的笑死我了",
			contentEn: "The TCP joke is killing me",
			contentParts: [
				{
					text: "TCP真的笑死我了",
					textEn: "The TCP joke is killing me",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
						alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
						altEn: "Wow",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1BNy6zTEtw/",
				title:
					"婚礼现场新郎“复盘”恋爱账走红！恋爱不到1300天 新娘提了1341次分手他回了1342次“不行”",
				titleEn:
					"A groom’s wedding recap goes viral: in under 1,300 days, the bride tried to break up 1,341 times and he said no 1,342 times",
				poster: {
					src: "/assets/images/moments/bilibili-BV1BNy6zTEtw.webp",
					alt: "婚礼现场新郎“复盘”恋爱账走红！恋爱不到1300天 新娘提了1341次分手他回了1342次“不行”：视频封面",
					altEn:
						"Video cover: A groom’s wedding recap goes viral: in under 1,300 days, the bride tried to break up 1,341 times and he said no 1,342 times",
				},
			},
		},
		{
			id: "with-her-forever-nov26",
			date: "2026-11-26T20:49:30+11:00",
			content:
				"谁不想一谈好几年\n狗屁新鲜感\n恶心\n重新认识一个人太难了\n我已经没有精力去认识了\n我想和一个人永远在一起\n永远\n我只想和她在一起\n永远...呀",
			contentEn:
				"Who doesn’t want a relationship that lasts for years?\nFuck the thrill of something new\nIt disgusts me\nGetting to know someone all over again is too hard\nI don’t have the energy for it anymore\nI want to be with one person forever\nForever\nI just want to be with her\nForever… you know",
		},
		{
			id: "bilibili-1274928322808119318",
			date: "2026-11-26T16:13:02+08:00",
			content: "长脑子了…",
			contentEn: "I can feel my brain growing…",
			contentParts: [
				{
					text: "长脑子了…",
					textEn: "I can feel my brain growing…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-56f703b8c38b9aeab668338e64e88e7b16175239.webp",
						alt: "[鸣潮·致予新世界动态表情包_认真]",
						altEn: "Taking this seriously",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-56f703b8c38b9aeab668338e64e88e7b16175239.webp",
						alt: "[鸣潮·致予新世界动态表情包_认真]",
						altEn: "Taking this seriously",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1PEsh6ZEEY/",
				title:
					"我给《Minecraft》里的一只鸡定下两条规则，结果它造出了这个 - Catica - 英语原声/中配",
				titleEn:
					"I gave a chicken in Minecraft two rules, and it built this — Catica (English original / Chinese dub)",
				poster: {
					src: "/assets/images/moments/bilibili-BV1PEsh6ZEEY.webp",
					alt: "我给《Minecraft》里的一只鸡定下两条规则，结果它造出了这个 - Catica - 英语原声/中配：视频封面",
					altEn:
						"Video cover: I gave a chicken in Minecraft two rules, and it built this — Catica (English original / Chinese dub)",
				},
			},
		},
		{
			id: "bilibili-1274926763710873616",
			date: "2026-11-26T16:06:59+08:00",
			content: "好样的，没丢份…👍🏻",
			contentEn: "Well done. You made us proud…👍🏻",
			contentParts: [
				{
					text: "好样的，没丢份…👍🏻",
					textEn: "Well done. You made us proud…👍🏻",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1kYyQzmEyn/",
				title: "我还是觉得挽昼三合一是对德蕾琪娜的不公平",
				titleEn:
					"I still think making Dialyn three characters in one is unfair to her",
				poster: {
					src: "/assets/images/moments/bilibili-BV1kYyQzmEyn.webp",
					alt: "我还是觉得挽昼三合一是对德蕾琪娜的不公平：视频封面",
					altEn:
						"Video cover: I still think making Dialyn three characters in one is unfair to her",
				},
			},
		},
		{
			id: "bilibili-1274823096076861448",
			date: "2026-11-26T09:24:42+08:00",
			content:
				"没绷住…\n刀工依旧什么钱都不愿意花，最愿意花的就是结婚的钱贷款结婚的鲨臂来",
			contentEn:
				"I lost it…\nThese guys still won’t spend money on anything except getting marriedHere come the idiots taking out loans to get married",
			contentParts: [
				{
					text: "没绷住…",
					textEn: "I lost it…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-be882665ddea29ce845459f160fbc988aa8609be.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_大手]",
						altEn: "Big hands",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-be882665ddea29ce845459f160fbc988aa8609be.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_大手]",
						altEn: "Big hands",
					},
				},
				{
					text: "\n刀工依旧什么钱都不愿意花，最愿意花的就是结婚的钱",
					textEn:
						"\nThese guys still won’t spend money on anything except getting married",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-f417f03c04c919547dafe18dfacf86d605b0403f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_拔刀]",
						altEn: "Drawing a sword",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-f417f03c04c919547dafe18dfacf86d605b0403f.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_拔刀]",
						altEn: "Drawing a sword",
					},
				},
				{
					text: "贷款结婚的鲨臂来",
					textEn: "Here come the idiots taking out loans to get married",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believe that?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-78b0eef60921ff358c08c82c43f5004229aab7c4.webp",
						alt: "[鸣潮·致予新世界动态表情包_这你都信]",
						altEn: "You believe that?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1cSnj6iELT/",
				title: "两个力工比彩礼",
				titleEn: "Two workers compare bride prices",
				poster: {
					src: "/assets/images/moments/bilibili-BV1cSnj6iELT.webp",
					alt: "两个力工比彩礼：视频封面",
					altEn: "Video cover: Two workers compare bride prices",
				},
			},
		},
		{
			id: "bilibili-1274817169017798661",
			date: "2026-11-26T09:01:42+08:00",
			content: "比那糟糕…",
			contentEn: "It’s worse than that…",
			contentParts: [
				{
					text: "比那糟糕…",
					textEn: "It’s worse than that…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
						alt: "[鸣潮·致予新世界动态表情包_委屈]",
						altEn: "Feeling wronged",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1SUyRzPEf1/",
				title: "他们不会牵过手了吧…？",
				titleEn: "They haven’t actually held hands, have they…?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1SUyRzPEf1.webp",
					alt: "他们不会牵过手了吧…？：视频封面",
					altEn: "Video cover: They haven’t actually held hands, have they…?",
				},
			},
		},
		{
			id: "bilibili-1274809738763173892",
			date: "2026-11-26T08:32:52+08:00",
			content: "笑死我了呀，这个我也能干好吧",
			contentEn: "I’m dying. Even I could do that job, right?",
			contentParts: [
				{
					text: "笑死我了呀，这个我也能干好吧",
					textEn: "I’m dying. Even I could do that job, right?",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-87f8d3511a71e47b14e63a5b5a39cff85c4a48e1.webp",
						alt: "[鸣潮·致予新世界动态表情包_拜托拜托！]",
						altEn: "Please, please!",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1xGW36TEwZ/",
				title: "Token Infra工程师面试体验",
				titleEn: "What a Token Infra engineer interview is like",
				poster: {
					src: "/assets/images/moments/bilibili-BV1xGW36TEwZ.webp",
					alt: "Token Infra工程师面试体验：视频封面",
					altEn: "Video cover: What a Token Infra engineer interview is like",
				},
			},
		},
		{
			id: "bilibili-1274648170653024293",
			date: "2026-11-25T22:05:54+08:00",
			content: "帅哭了",
			contentEn: "So cool I could cry",
			contentParts: [
				{
					text: "帅哭了",
					textEn: "So cool I could cry",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1esyZz7ExF/",
				title: "《绝区零》挽昼角色展示 | 日陨之前",
				titleEn:
					"Zenless Zone Zero | Dialyn Character Showcase: Before the Sun Falls",
				poster: {
					src: "/assets/images/moments/bilibili-BV1esyZz7ExF.webp",
					alt: "《绝区零》挽昼角色展示 | 日陨之前：视频封面",
					altEn:
						"Video cover: Zenless Zone Zero | Dialyn Character Showcase: Before the Sun Falls",
				},
			},
		},
		{
			id: "bilibili-1274593796346085414",
			date: "2026-11-25T18:34:54+08:00",
			content:
				"请输入文本\n\n我们不要再聊音乐、游戏、二次元和小动物了好吗？ 我们可以聊聊你最近的项目进展吗？ 做到哪一步了呀，有能放进简历的成果了吗？ 你负责的部分多吗，面试的时候能讲清楚吗？ 如果还没想好读研还是工作，要不要两边都准备一下？ 辛苦一点也没关系，多一个选择总是好的。 \n\n你想去哪个城市实习呀，北京、上海，还是杭州？ 对工资有要求吗，房补和饭补呢？ 如果钱少一点，但能在简历上多一个大厂名字，你愿意去吗？ 一周能到岗几天，至少能做三个月吗？ 你手上有几个 offer了，最想去的那家回复了吗？ 邮箱看过了吗，垃圾箱里也找找呢？ 说不定是你漏看了。\n\n对了，你开始学AI了吗，Agent做出来了吗？ 只会调用接口是不是不太够呀，要不要再加点东西？ 你最近是不是又收藏了几个教程，后来打开过吗？ 没关系，我们可以一起学。 你导师最近有空看吗，实验室的卡排得上吗？\n\n 我们聊点轻松的吧，你秋招准备得怎么样了？ 公园明年还在那里，但今年的岗位明年不一定有。 小猫应该会有人喂的，你收藏的那个岗位今晚就截止了。\n\n 你先别看天了，你网申填完了吗？ 要不我们找家咖啡馆坐坐，窗边有插座，正好把简历再改一遍。\n\n好了你也别看了，我喜欢你",
			contentEn:
				"Enter text\n\nCan we stop talking about music, games, anime, and little animals? Can we talk about how your project’s going? How far along are you? Is there anything you can put on your résumé yet? Did you do a substantial part of the work, and can you explain it clearly in an interview? If you haven’t decided between grad school and work, how about preparing for both? A little extra work is fine. It’s always good to have another option.\n\nWhere do you want to intern, Beijing, Shanghai, or Hangzhou? What kind of salary do you want? Do you need a housing or meal allowance? If the pay is a bit lower but you get a big company on your résumé, would you take it? How many days a week can you work? Can you commit to at least three months? How many offers do you have? Has your first choice replied? Have you checked your email? Look in spam, too. Maybe you missed it.\n\nOh, have you started learning AI? Did you build an agent yet? Just calling an API might not be enough. Want to add something else? Have you bookmarked more tutorials lately? Did you ever open them? It’s okay, we can learn together. Does your advisor have time to look at it? Can you get time on the lab’s GPUs?\n\nLet’s talk about something lighter. How’s your fall recruiting prep going? The park will be there next year, but this year’s jobs might not be. Someone will probably feed the cat. That job you saved closes tonight.\n\nStop looking at the sky for a minute. Have you finished your online applications? We could sit at a café. There’s a power outlet by the window, and we can go over your résumé one more time.\n\nOkay, stop looking. I like you",
			contentParts: [
				{
					text: "请输入文本\n\n我们不要再聊音乐、游戏、二次元和小动物了好吗？ 我们可以聊聊你最近的项目进展吗？ 做到哪一步了呀，有能放进简历的成果了吗？ 你负责的部分多吗，面试的时候能讲清楚吗？ 如果还没想好读研还是工作，要不要两边都准备一下？ 辛苦一点也没关系，多一个选择总是好的。 \n\n你想去哪个城市实习呀，北京、上海，还是杭州？ 对工资有要求吗，房补和饭补呢？ 如果钱少一点，但能在简历上多一个大厂名字，你愿意去吗？ 一周能到岗几天，至少能做三个月吗？ 你手上有几个 offer了，最想去的那家回复了吗？ 邮箱看过了吗，垃圾箱里也找找呢？ 说不定是你漏看了。\n\n对了，你开始学AI了吗，Agent做出来了吗？ 只会调用接口是不是不太够呀，要不要再加点东西？ 你最近是不是又收藏了几个教程，后来打开过吗？ 没关系，我们可以一起学。 你导师最近有空看吗，实验室的卡排得上吗？",
					textEn:
						"Enter text\n\nCan we stop talking about music, games, anime, and little animals? Can we talk about how your project’s going? How far along are you? Is there anything you can put on your résumé yet? Did you do a substantial part of the work, and can you explain it clearly in an interview? If you haven’t decided between grad school and work, how about preparing for both? A little extra work is fine. It’s always good to have another option.\n\nWhere do you want to intern, Beijing, Shanghai, or Hangzhou? What kind of salary do you want? Do you need a housing or meal allowance? If the pay is a bit lower but you get a big company on your résumé, would you take it? How many days a week can you work? Can you commit to at least three months? How many offers do you have? Has your first choice replied? Have you checked your email? Look in spam, too. Maybe you missed it.\n\nOh, have you started learning AI? Did you build an agent yet? Just calling an API might not be enough. Want to add something else? Have you bookmarked more tutorials lately? Did you ever open them? It’s okay, we can learn together. Does your advisor have time to look at it? Can you get time on the lab’s GPUs?",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-7d4d58adfe504c71700c1bea0764a42c4ece817c.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_睡觉]",
						altEn: "Sleeping",
					},
				},
				{
					text: "\n\n 我们聊点轻松的吧，你秋招准备得怎么样了？ 公园明年还在那里，但今年的岗位明年不一定有。 小猫应该会有人喂的，你收藏的那个岗位今晚就截止了。\n\n 你先别看天了，你网申填完了吗？ 要不我们找家咖啡馆坐坐，窗边有插座，正好把简历再改一遍。\n\n好了你也别看了，我喜欢你",
					textEn:
						"\n\nLet’s talk about something lighter. How’s your fall recruiting prep going? The park will be there next year, but this year’s jobs might not be. Someone will probably feed the cat. That job you saved closes tonight.\n\nStop looking at the sky for a minute. Have you finished your online applications? We could sit at a café. There’s a power outlet by the window, and we can go over your résumé one more time.\n\nOkay, stop looking. I like you",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
						alt: "[鸣潮·致予新世界动态表情包_给你心心]",
						altEn: "Sending hearts",
					},
				},
			],
			images: [
				{
					src: "/assets/images/moments/bilibili-1274593796346085414.webp",
					width: 960,
					height: 1016,
					fit: "contain",
					alt: "一张戴女仆头饰的粉发角色表情图",
					altEn:
						"Reaction image of a pink-haired character in a maid headdress",
				},
			],
		},
		{
			id: "clouds-part-nov25",
			date: "2026-11-25T21:01:36+11:00",
			content: "拨开云雾见天日，守得云开见明月",
			contentEn:
				"Sweep away the mist to see the sun. Wait for the clouds to part and the bright moon appears.",
		},
		{
			id: "twenty-and-still-loving-nov25",
			date: "2026-11-25T19:07:22+11:00",
			content:
				"都20岁的人了\n谈个恋爱还是想着搞纯爱\n还是和小孩一样\n无时无刻期待着对方的消息\n自己无论多忙也想和对方说话\n遇到喜欢的人\n看见什么就会想着给对方买\n还是高敏感人群\n会内耗焦虑\n会想东想西\n老天爷在这个快餐式的恋爱时代\n像我们这种人真的会幸福吗",
			contentEn:
				"I’m already twenty\nStill hoping for something pure when I fall in love\nStill like a kid\nWaiting for a message from them all the time\nWanting to talk to them no matter how busy I am\nWhen I meet someone I like\nEverything I see makes me want to buy it for them\nStill too sensitive\nGetting anxious and wearing myself out\nOverthinking every little thing\nGod, in this age of fast-food romance\nCan people like us really be happy?",
		},
		{
			id: "bilibili-1274312609167835138",
			date: "2026-11-25T00:23:45+08:00",
			content: "根本没有这样的HTML！！",
			contentEn: "There’s no such thing as HTML like that!!",
			contentParts: [
				{
					text: "根本没有这样的HTML！！",
					textEn: "There’s no such thing as HTML like that!!",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
						alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
						altEn: "What are you saying?",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1jdyGzbE8u/",
				title:
					"我做了一个无法关闭广告且越充值广告越多的网站。大家可以去体验一下。【B站AI创造公开赛】",
				titleEn:
					"I made a website where you can’t close ads and paying adds even more. Give it a try! [Bilibili AI Creation Open]",
				poster: {
					src: "/assets/images/moments/bilibili-BV1jdyGzbE8u.webp",
					alt: "我做了一个无法关闭广告且越充值广告越多的网站。大家可以去体验一下。【B站AI创造公开赛】：视频封面",
					altEn:
						"Video cover: I made a website where you can’t close ads and paying adds even more. Give it a try! [Bilibili AI Creation Open]",
				},
			},
		},
		{
			id: "bilibili-1274279366139838498",
			date: "2026-11-24T22:14:45+08:00",
			content: "哥几个，我真的怕了",
			contentEn: "Guys, I’m honestly scared",
			contentParts: [
				{
					text: "哥几个，我真的怕了",
					textEn: "Guys, I’m honestly scared",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1jYyez9EQG/",
				title: "玩绝区零的都不是好东西…..",
				titleEn: "Everyone who plays Zenless Zone Zero is up to no good…",
				poster: {
					src: "/assets/images/moments/bilibili-BV1jYyez9EQG.webp",
					alt: "玩绝区零的都不是好东西…..：视频封面",
					altEn:
						"Video cover: Everyone who plays Zenless Zone Zero is up to no good…",
				},
			},
		},
		{
			id: "bilibili-1274255378706595863",
			date: "2026-11-24T20:41:40+08:00",
			content: "好像串了",
			contentEn: "Looks like they got their wires crossed",
			contentParts: [
				{
					text: "好像串了",
					textEn: "Looks like they got their wires crossed",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1eAyLzaE2A/",
				title: "这期盐都不盐了",
				titleEn: "They’re not even pretending to be subtle anymore",
				poster: {
					src: "/assets/images/moments/bilibili-BV1eAyLzaE2A.webp",
					alt: "这期盐都不盐了：视频封面",
					altEn:
						"Video cover: They’re not even pretending to be subtle anymore",
				},
			},
		},
		{
			id: "bilibili-1274237365630533650",
			date: "2026-11-24T19:31:46+08:00",
			content: "轻松绷住…",
			contentEn: "I definitely kept a straight face…",
			contentParts: [
				{
					text: "轻松绷住…",
					textEn: "I definitely kept a straight face…",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
						alt: "[鸣潮·致予新世界动态表情包_坐好了]",
						altEn: "Sit tight",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1z4s66VEic/",
				title: "爆笑！评论区网友全是添乱的",
				titleEn: "I’m dying! Everyone in the comments is making things worse",
				poster: {
					src: "/assets/images/moments/bilibili-BV1z4s66VEic.webp",
					alt: "爆笑！评论区网友全是添乱的：视频封面",
					altEn:
						"Video cover: I’m dying! Everyone in the comments is making things worse",
				},
			},
		},
		{
			id: "bilibili-1274218961665261575",
			date: "2026-11-24T18:20:21+08:00",
			content: "对的对的",
			contentEn: "Exactly, exactly",
			contentParts: [
				{
					text: "对的对的",
					textEn: "Exactly, exactly",
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9dd5b961cb9a24a0e5feaeabbd8d6e6835f454fb.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_对的]",
						altEn: "Exactly",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9dd5b961cb9a24a0e5feaeabbd8d6e6835f454fb.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_对的]",
						altEn: "Exactly",
					},
				},
				{
					emoji: {
						src: "/assets/emojis/moments/bili-9dd5b961cb9a24a0e5feaeabbd8d6e6835f454fb.webp",
						alt: "[鸣潮2周年同人绘画动态表情包_对的]",
						altEn: "Exactly",
					},
				},
			],
			media: {
				type: "bilibili",
				url: "https://www.bilibili.com/video/BV1vryfzsEXN/",
				title: "大内卷时代，普通人该如何时间管理？",
				titleEn:
					"How can ordinary people manage their time in the age of relentless competition?",
				poster: {
					src: "/assets/images/moments/bilibili-BV1vryfzsEXN.webp",
					alt: "大内卷时代，普通人该如何时间管理？：视频封面",
					altEn:
						"Video cover: How can ordinary people manage their time in the age of relentless competition?",
				},
			},
		},
		...personalPagesConfig.moments.items,
	],
};
