import type { MomentItem, SocialImage } from "@/types/personalPagesConfig";

const emoji = {
	脸红: {
		src: "/assets/emojis/moments/bili-104e4718591cc9f0d14f9d0994244123f915e048.png",
		alt: "[超辉夜姬表情包_脸红]",
		altEn: "Blushing",
	},
	擦泪: {
		src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
		alt: "[超辉夜姬表情包_擦泪]",
		altEn: "Wiping tears",
	},
	给你心心: {
		src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
		alt: "[鸣潮·致予新世界动态表情包_给你心心]",
		altEn: "Sending hearts",
	},
	"啊？": {
		src: "/assets/emojis/moments/bili-2668cf02c02681bc5b4309829c49234555b430ec.png",
		alt: "[超辉夜姬表情包_啊？]",
		altEn: "Huh?",
	},
	威胁: {
		src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
		alt: "[超辉夜姬表情包_威胁]",
		altEn: "Threatening",
	},
	拜托了: {
		src: "/assets/emojis/moments/bili-e026f713c7351a2d83f79e19fb7087701abe21b4.png",
		alt: "[超辉夜姬表情包_拜托了]",
		altEn: "Please",
	},
	委屈: {
		src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
		alt: "[鸣潮·致予新世界动态表情包_委屈]",
		altEn: "Feeling hurt",
	},
	开心: {
		src: "/assets/emojis/moments/bili-3fc93ceeb8b10cdb30248e5f28af8727eca5961e.png",
		alt: "[超辉夜姬表情包_开心]",
		altEn: "Happy",
	},
	伤心: {
		src: "/assets/emojis/moments/bili-443425ba4fd62e76b94048064ec69ff2b4d56601.png",
		alt: "[超辉夜姬表情包_伤心]",
		altEn: "Sad",
	},
	加油: {
		src: "/assets/emojis/moments/bili-02d72bbdb3b474068de12e5623731f4cc867efa8.png",
		alt: "[超辉夜姬表情包_加油]",
		altEn: "Cheering",
	},
	害羞: {
		src: "/assets/emojis/moments/bili-a9c5c20f333922667c2d33817d726fddab7e1ac0.png",
		alt: "[鸣潮·共鸣与群星_害羞]",
		altEn: "Shy",
	},
	哭了: {
		src: "/assets/emojis/moments/bili-7bb5280552ec6903593b24aeb5e33a177d01abae.png",
		alt: "[鸣潮·共鸣与群星_哭了]",
		altEn: "Crying",
	},
	灵魂出窍: {
		src: "/assets/emojis/moments/bili-d895473a51f163c6dea7cbcbaa594a1578342332.png",
		alt: "[超辉夜姬表情包_灵魂出窍]",
		altEn: "Soul leaving the body",
	},
	做笔记: {
		src: "/assets/emojis/moments/bili-b9a6094af587977b4df63c5525c23a992e12911b.png",
		alt: "[鸣潮·共鸣与群星_做笔记]",
		altEn: "Taking notes",
	},
	落魄: {
		src: "/assets/emojis/moments/bili-d4cbf4b531f67d940e473d854269c0e67b2ae0f3.png",
		alt: "[鸣潮·共鸣与群星_落魄]",
		altEn: "Dejected",
	},
	起床: {
		src: "/assets/emojis/moments/bili-6a069ecbfb526613ac11305aee88d0981459ae55.png",
		alt: "[鸣潮·共鸣与群星_起床]",
		altEn: "Getting up",
	},
	捏捏: {
		src: "/assets/emojis/moments/bili-da81b7cf658330c7ae6aa4ad59276e6d7b4e48c3.png",
		alt: "[鸣潮·共鸣与群星_捏捏]",
		altEn: "Pinching cheeks",
	},
	耶耶: {
		src: "/assets/emojis/moments/bili-576262ee99ae3f97b20c1e9543a3a49abd54e9ae.png",
		alt: "[超辉夜姬表情包_耶耶]",
		altEn: "Yay",
	},
	我想想: {
		src: "/assets/emojis/moments/bili-2b331730be67c15ebd7fae681d1e217f8e7e4861.png",
		alt: "[超辉夜姬表情包_我想想]",
		altEn: "Let me think",
	},
	气鼓鼓: {
		src: "/assets/emojis/moments/bili-c1948d3e34143b0b6598bb08b4bc57fb5bbe3e0c.png",
		alt: "[超辉夜姬表情包_气鼓鼓]",
		altEn: "Pouting",
	},
	拔刀: {
		src: "/assets/emojis/moments/bili-f417f03c04c919547dafe18dfacf86d605b0403f.webp",
		alt: "[鸣潮2周年同人绘画动态表情包_拔刀]",
		altEn: "Drawing a sword",
	},
	我有个想法: {
		src: "/assets/emojis/moments/bili-117470ad53d730e2b94309ca8cfbdb34bc55fda9.webp",
		alt: "[鸣潮2周年同人绘画动态表情包_我有个想法]",
		altEn: "I have an idea",
	},
	疑惑: {
		src: "/assets/emojis/moments/bili-7095c5c8ed5679986a8ee7200881e2b92b9a3a69.webp",
		alt: "[鸣潮2周年同人绘画动态表情包_疑惑]",
		altEn: "Puzzled",
	},
} satisfies Record<string, SocialImage>;

// Bilibili detail-page publication times in Asia/Shanghai.
export const december11Moments: MomentItem[] = [
	{
		id: "bilibili-dynamic-1280392895600263173",
		date: "2026-12-11T09:38:00+08:00",
		content: "",
		contentEn: "",
		contentParts: [
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		],
		images: [
			{
				src: "/assets/images/moments/bilibili-dynamic-1280392895600263173.webp",
				width: 1280,
				height: 1856,
				alt: "关于想一直谈幼稚恋爱的贴文截图",
				altEn:
					"Screenshot of a post about staying playful and affectionate in love",
				fit: "contain",
			},
		],
	},
	{
		id: "bilibili-BV1P7CqzBEWg",
		date: "2026-12-10T20:15:00+08:00",
		content: "有。",
		contentEn: "There is.",
		contentParts: [
			{ text: "有。", textEn: "There is." },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1P7CqzBEWg/",
			title: "Situationship中有/没有真爱 | 2026bilibili老友赛",
			titleEn:
				"Is there true love in a situationship? | 2026 Bilibili Old Friends Debate",
			poster: {
				src: "/assets/images/moments/bilibili-BV1P7CqzBEWg.webp",
				alt: "Situationship中有/没有真爱 | 2026bilibili老友赛：视频封面",
				altEn:
					"Video cover: Is there true love in a situationship? | 2026 Bilibili Old Friends Debate",
			},
		},
	},
	{
		id: "bilibili-BV1xRk9zWEDU",
		date: "2026-12-10T19:08:00+08:00",
		content: "盘点那些原神的顶级救场…😂😂",
		contentEn: "A roundup of Genshin’s greatest last-minute saves…😂😂",
		contentParts: [
			{
				text: "盘点那些原神的顶级救场…😂😂",
				textEn: "A roundup of Genshin’s greatest last-minute saves…😂😂",
			},
			{ emoji: emoji["啊？"] },
			{ emoji: emoji["啊？"] },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1xRk9zWEDU/",
			title: "聊聊澄潇宇某音被封&我在政治试卷上写光信台词",
			titleEn:
				"On Cheng Xiaoyu’s Douyin ban and quoting Guang Xin on my politics exam",
			poster: {
				src: "/assets/images/moments/bilibili-BV1xRk9zWEDU.webp",
				alt: "聊聊澄潇宇某音被封&我在政治试卷上写光信台词：视频封面",
				altEn:
					"Video cover: On Cheng Xiaoyu’s Douyin ban and quoting Guang Xin on my politics exam",
			},
		},
	},
	{
		id: "bilibili-BV11nkyzRETL",
		date: "2026-12-10T18:18:00+08:00",
		content: "你的水平远在我之上…",
		contentEn: "You’re on a whole other level…",
		contentParts: [
			{ text: "你的水平远在我之上…", textEn: "You’re on a whole other level…" },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV11nkyzRETL/",
			title: "用西海岸口音背诵《蜀道难》",
			titleEn: "Reciting ‘The Road to Shu Is Hard’ in a West Coast accent",
			poster: {
				src: "/assets/images/moments/bilibili-BV11nkyzRETL.webp",
				alt: "用西海岸口音背诵《蜀道难》：视频封面",
				altEn:
					"Video cover: Reciting ‘The Road to Shu Is Hard’ in a West Coast accent",
			},
		},
	},
	{
		id: "bilibili-BV1kZCvzaE3w",
		date: "2026-12-10T15:00:00+08:00",
		content: "很难想象一个视频可以有机会收获三张律师函……",
		contentEn:
			"Hard to imagine a single video could earn three letters from lawyers……",
		contentParts: [
			{
				text: "很难想象一个视频可以有机会收获三张律师函……",
				textEn:
					"Hard to imagine a single video could earn three letters from lawyers……",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1kZCvzaE3w/",
			title: "我们只是普通的游戏制作人罢了",
			titleEn: "We’re just ordinary game developers",
			poster: {
				src: "/assets/images/moments/bilibili-BV1kZCvzaE3w.webp",
				alt: "我们只是普通的游戏制作人罢了：视频封面",
				altEn: "Video cover: We’re just ordinary game developers",
			},
		},
	},
	{
		id: "bilibili-BV1hH1UzHELw",
		date: "2026-12-10T14:20:00+08:00",
		content: "",
		contentEn: "",
		contentParts: [{ emoji: emoji.拜托了 }, { emoji: emoji.拜托了 }],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1hH1UzHELw/",
			title: "道德感越低，配得感越高",
			titleEn: "The fewer scruples you have, the more you feel entitled to",
			poster: {
				src: "/assets/images/moments/bilibili-BV1hH1UzHELw.webp",
				alt: "道德感越低，配得感越高：视频封面",
				altEn:
					"Video cover: The fewer scruples you have, the more you feel entitled to",
			},
		},
	},
	{
		id: "bilibili-BV1Kqsu6KESs",
		date: "2026-12-10T13:58:00+08:00",
		content: "唉…这难道也是我吗…",
		contentEn: "Sigh… Is this me too…",
		contentParts: [
			{ text: "唉…这难道也是我吗…", textEn: "Sigh… Is this me too…" },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.擦泪 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Kqsu6KESs/",
			title: "细腻的人唯独没有看到自己的珍贵",
			titleEn: "Sensitive people see everyone’s worth except their own",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Kqsu6KESs.webp",
				alt: "细腻的人唯独没有看到自己的珍贵：视频封面",
				altEn:
					"Video cover: Sensitive people see everyone’s worth except their own",
			},
		},
	},
	{
		id: "bilibili-BV1Pay7znEVw",
		date: "2026-12-10T13:46:00+08:00",
		content: "我也是呀…",
		contentEn: "Me too…",
		contentParts: [
			{ text: "我也是呀…", textEn: "Me too…" },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Pay7znEVw/",
			title: "我很喜欢那种慢慢变熟的关系",
			titleEn: "I love relationships where you get closer little by little",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Pay7znEVw.webp",
				alt: "我很喜欢那种慢慢变熟的关系：视频封面",
				altEn:
					"Video cover: I love relationships where you get closer little by little",
			},
		},
	},
	{
		id: "bilibili-BV1kFydzdEqj",
		date: "2026-12-10T13:44:00+08:00",
		content: "人类群星闪耀时，我真的绷不住了……",
		contentEn: "Humanity’s finest hour. I really lost it……",
		contentParts: [
			{
				text: "人类群星闪耀时，我真的绷不住了……",
				textEn: "Humanity’s finest hour. I really lost it……",
			},
			{ emoji: emoji.开心 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1kFydzdEqj/",
			title: "本来以为mojang很神...这些玩家更神",
			titleEn:
				"I thought Mojang was something else… These players are even wilder",
			poster: {
				src: "/assets/images/moments/bilibili-BV1kFydzdEqj.webp",
				alt: "本来以为mojang很神...这些玩家更神：视频封面",
				altEn:
					"Video cover: I thought Mojang was something else… These players are even wilder",
			},
		},
	},
	{
		id: "bilibili-BV1Lfkaz3Enb",
		date: "2026-12-10T13:37:00+08:00",
		content: "",
		contentEn: "",
		contentParts: [
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.伤心 },
			{ emoji: emoji.伤心 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Lfkaz3Enb/",
			title: "喜欢就去告白，我不缺朋友，但缺你",
			titleEn:
				"If you like them, tell them. I have enough friends. I want you.",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Lfkaz3Enb.webp",
				alt: "喜欢就去告白，我不缺朋友，但缺你：视频封面",
				altEn:
					"Video cover: If you like them, tell them. I have enough friends. I want you.",
			},
		},
	},
	{
		id: "bilibili-BV1ukxH65EVM",
		date: "2026-12-10T13:31:00+08:00",
		content: "那个你…我们终将重逢！",
		contentEn: "You, the one I’m thinking of… We’ll meet again!",
		contentParts: [
			{
				text: "那个你…我们终将重逢！",
				textEn: "You, the one I’m thinking of… We’ll meet again!",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.拜托了 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1ukxH65EVM/",
			title: "“时间会让我们重逢。”",
			titleEn: "‘Time will bring us together again.’",
			poster: {
				src: "/assets/images/moments/bilibili-BV1ukxH65EVM.webp",
				alt: "“时间会让我们重逢。”：视频封面",
				altEn: "Video cover: ‘Time will bring us together again.’",
			},
		},
	},
	{
		id: "bilibili-BV19dyJzrEUD",
		date: "2026-12-10T13:18:00+08:00",
		content: "Tomorrow everything will be fine…\n关于恋爱…我们是挚友呀…",
		contentEn:
			"Tomorrow everything will be fine…\nAs for romance… we’re dear friends…",
		contentParts: [
			{
				text: "Tomorrow everything will be fine…",
				textEn: "Tomorrow everything will be fine…",
			},
			{ emoji: emoji.拜托了 },
			{
				text: "\n关于恋爱…我们是挚友呀…",
				textEn: "\nAs for romance… we’re dear friends…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV19dyJzrEUD/",
			title: "“鲤鱼金句.”",
			titleEn: "‘Liyu’s best lines’",
			poster: {
				src: "/assets/images/moments/bilibili-BV19dyJzrEUD.webp",
				alt: "“鲤鱼金句.”：视频封面",
				altEn: "Video cover: ‘Liyu’s best lines’",
			},
		},
	},
	{
		id: "bilibili-BV1cACizFE2r",
		date: "2026-12-10T10:29:00+08:00",
		content: "哈哈哈哈…",
		contentEn: "Hahahaha…",
		contentParts: [
			{ text: "哈哈哈哈…", textEn: "Hahahaha…" },
			{ emoji: emoji.加油 },
			{ emoji: emoji.加油 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1cACizFE2r/",
			title: "于是他们把资本压榨说成你脱不下长衫",
			titleEn:
				"Then they blame capitalist exploitation on your refusal to take off the scholar’s gown",
			poster: {
				src: "/assets/images/moments/bilibili-BV1cACizFE2r.webp",
				alt: "于是他们把资本压榨说成你脱不下长衫：视频封面",
				altEn:
					"Video cover: Then they blame capitalist exploitation on your refusal to take off the scholar’s gown",
			},
		},
	},
	{
		id: "bilibili-BV1kFCizcEEJ",
		date: "2026-12-10T09:24:00+08:00",
		content: "kksk",
		contentEn: "kksk",
		contentParts: [
			{ text: "kksk", textEn: "kksk" },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1kFCizcEEJ/",
			title:
				"全网首发《心似烟火》活司凤版⚡全都是借口！司凤音乐就由我来终结⚡【乙骨忧太の小曲】",
			titleEn:
				"Premiere: ‘Heart Like Fireworks’ (Live Sifeng Edition) ⚡ All excuses! I’ll put an end to Sifeng music ⚡ Yuta Okkotsu’s tune",
			poster: {
				src: "/assets/images/moments/bilibili-BV1kFCizcEEJ.webp",
				alt: "全网首发《心似烟火》活司凤版⚡全都是借口！司凤音乐就由我来终结⚡【乙骨忧太の小曲】：视频封面",
				altEn:
					"Video cover: Premiere: ‘Heart Like Fireworks’ (Live Sifeng Edition) ⚡ All excuses! I’ll put an end to Sifeng music ⚡ Yuta Okkotsu’s tune",
			},
		},
	},
	{
		id: "bilibili-BV1FHyrzLEJr",
		date: "2026-12-10T09:15:00+08:00",
		content: "吓哭了……这架势是要爆发世界大战了吧……",
		contentEn:
			"I’m scared to tears…… At this rate, are we about to get a world war……",
		contentParts: [
			{
				text: "吓哭了……这架势是要爆发世界大战了吧……",
				textEn:
					"I’m scared to tears…… At this rate, are we about to get a world war……",
			},
			{ emoji: emoji["啊？"] },
			{ emoji: emoji["啊？"] },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1FHyrzLEJr/",
			title: "谷歌加入AI数学竞赛，于github挂出6篇论文",
			titleEn: "Google joins the AI math race and posts six papers on GitHub",
			poster: {
				src: "/assets/images/moments/bilibili-BV1FHyrzLEJr.webp",
				alt: "谷歌加入AI数学竞赛，于github挂出6篇论文：视频封面",
				altEn:
					"Video cover: Google joins the AI math race and posts six papers on GitHub",
			},
		},
	},
	{
		id: "bilibili-dynamic-1279869674077552645",
		date: "2026-12-09T23:48:00+08:00",
		content:
			"又看到了一遍…\n唉…我似乎已经错过那个「她」了…\n\n但我不会再错过我自己了…",
		contentEn:
			"I saw it again…\nSigh… I think I’ve already missed my chance with her…\n\nBut I won’t miss my chance to be myself again…",
		contentParts: [
			{ text: "又看到了一遍…\n", textEn: "I saw it again…\n" },
			{
				text: "唉…我似乎已经错过那个「她」了…",
				textEn: "Sigh… I think I’ve already missed my chance with her…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{
				text: "\n\n但我不会再错过我自己了…",
				textEn: "\n\nBut I won’t miss my chance to be myself again…",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
		],
		images: [
			{
				src: "/assets/images/moments/lifelong-love-dec08.png",
				width: 1280,
				height: 896,
				alt: "关于从学生时代相伴一生的贴文截图",
				altEn: "Screenshot of a post about staying together from school onward",
				fit: "contain",
			},
		],
	},
	{
		id: "bilibili-BV1BUCiztE9z",
		date: "2026-12-09T22:14:00+08:00",
		content: "看完怀念自己的童年了娅....欲买桂花同载酒，终不似，少年游…",
		contentEn:
			"Watching this made me miss my childhood.... I could buy osmanthus and take wine aboard, but it would never feel like those outings in my youth…",
		contentParts: [
			{
				text: "看完怀念自己的童年了娅....",
				textEn: "Watching this made me miss my childhood....",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{
				text: "欲买桂花同载酒，终不似，少年游…",
				textEn:
					" I could buy osmanthus and take wine aboard, but it would never feel like those outings in my youth…",
			},
			{ emoji: emoji.哭了 },
			{ emoji: emoji.哭了 },
			{ emoji: emoji.哭了 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1BUCiztE9z/",
			title: "去了一趟杭州。",
			titleEn: "A trip to Hangzhou",
			poster: {
				src: "/assets/images/moments/bilibili-BV1BUCiztE9z.webp",
				alt: "去了一趟杭州。：视频封面",
				altEn: "Video cover: A trip to Hangzhou",
			},
		},
	},
	{
		id: "bilibili-BV1P5CAzkESS",
		date: "2026-12-09T19:09:00+08:00",
		content: "………",
		contentEn: "………",
		contentParts: [
			{ text: "………", textEn: "………" },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.灵魂出窍 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1P5CAzkESS/",
			title: "欲买桂花同载酒，终不似，少年游。",
			titleEn:
				"I could buy osmanthus and take wine aboard, but it would never feel like those outings in my youth",
			poster: {
				src: "/assets/images/moments/bilibili-BV1P5CAzkESS.webp",
				alt: "欲买桂花同载酒，终不似，少年游。：视频封面",
				altEn:
					"Video cover: I could buy osmanthus and take wine aboard, but it would never feel like those outings in my youth",
			},
		},
	},
	{
		id: "bilibili-BV1pPWq6BEdD",
		date: "2026-12-09T18:15:00+08:00",
		content: "恍如隔世…",
		contentEn: "It feels like another lifetime…",
		contentParts: [
			{ text: "恍如隔世…", textEn: "It feels like another lifetime…" },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.灵魂出窍 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1pPWq6BEdD/",
			title: "崩坏3开放世界发展历程",
			titleEn: "A history of Honkai Impact 3rd’s open worlds",
			poster: {
				src: "/assets/images/moments/bilibili-BV1pPWq6BEdD.webp",
				alt: "崩坏3开放世界发展历程：视频封面",
				altEn: "Video cover: A history of Honkai Impact 3rd’s open worlds",
			},
		},
	},
	{
		id: "bilibili-BV1yUkmzPEwR",
		date: "2026-12-09T16:58:00+08:00",
		content: "一瞬芳华抵万年…",
		contentEn: "One beautiful moment is worth ten thousand years…",
		contentParts: [
			{
				text: "一瞬芳华抵万年…",
				textEn: "One beautiful moment is worth ten thousand years…",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1yUkmzPEwR/",
			title: "“生活没变好，但这些瞬间一直在”",
			titleEn: "‘Life hasn’t gotten better, but these moments are still here’",
			poster: {
				src: "/assets/images/moments/bilibili-BV1yUkmzPEwR.webp",
				alt: "“生活没变好，但这些瞬间一直在”：视频封面",
				altEn:
					"Video cover: ‘Life hasn’t gotten better, but these moments are still here’",
			},
		},
	},
	{
		id: "bilibili-BV1jtWC6jEfs",
		date: "2026-12-09T16:08:00+08:00",
		content: "笑的我不行了",
		contentEn: "I can’t stop laughing",
		contentParts: [
			{ text: "笑的我不行了", textEn: "I can’t stop laughing" },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1jtWC6jEfs/",
			title: "传奇历史人物志——法拉第",
			titleEn: "Legendary figures in history: Faraday",
			poster: {
				src: "/assets/images/moments/bilibili-BV1jtWC6jEfs.webp",
				alt: "传奇历史人物志——法拉第：视频封面",
				altEn: "Video cover: Legendary figures in history: Faraday",
			},
		},
	},
	{
		id: "bilibili-BV14ekaztE6V",
		date: "2026-12-09T16:03:00+08:00",
		content: "虽然你说的都很对，但是UP你这个语言系统是不是有点雷霆……？？？",
		contentEn:
			"You’re right about all of it, but the way you talk is a little unhinged……???",
		contentParts: [
			{
				text: "虽然你说的都很对，但是UP你这个语言系统是不是有点雷霆……？？？",
				textEn:
					"You’re right about all of it, but the way you talk is a little unhinged……???",
			},
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV14ekaztE6V/",
			title: "传奇历史人物志——冯诺依曼",
			titleEn: "Legendary figures in history: von Neumann",
			poster: {
				src: "/assets/images/moments/bilibili-BV14ekaztE6V.webp",
				alt: "传奇历史人物志——冯诺依曼：视频封面",
				altEn: "Video cover: Legendary figures in history: von Neumann",
			},
		},
	},
	{
		id: "bilibili-BV1Ki18zFEDP",
		date: "2026-12-09T15:36:00+08:00",
		content:
			"从现在前沿AI的技术门槛来说，是的。但未来毕竟从来都是难以预测的…我无法说是否向往，但还是顺应时代的发展好了…至于情感问题，似乎并不是这个时候考虑的…",
		contentEn:
			"Given the technical barriers at the AI frontier today, yes. But the future has always been hard to predict… I can’t say whether I look forward to it, but I’ll go with the times… As for relationships, this doesn’t seem like the moment to think about them…",
		contentParts: [
			{
				text: "从现在前沿AI的技术门槛来说，是的。但未来毕竟从来都是难以预测的…",
				textEn:
					"Given the technical barriers at the AI frontier today, yes. But the future has always been hard to predict…",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
			{
				text: "我无法说是否向往，但还是顺应时代的发展好了…",
				textEn:
					" I can’t say whether I look forward to it, but I’ll go with the times…",
			},
			{ emoji: emoji.做笔记 },
			{ emoji: emoji.做笔记 },
			{
				text: "至于情感问题，似乎并不是这个时候考虑的…",
				textEn:
					" As for relationships, this doesn’t seem like the moment to think about them…",
			},
			{ emoji: emoji.落魄 },
			{ emoji: emoji.落魄 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Ki18zFEDP/",
			title: "人类的未来走向何方？潜入乌托邦与反乌托邦",
			titleEn: "Where is humanity headed? A dive into utopia and dystopia",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Ki18zFEDP.webp",
				alt: "人类的未来走向何方？潜入乌托邦与反乌托邦：视频封面",
				altEn:
					"Video cover: Where is humanity headed? A dive into utopia and dystopia",
			},
		},
	},
	{
		id: "bilibili-BV1Mz1ezCE4k",
		date: "2026-12-09T14:39:00+08:00",
		content: "自然不会…不要歌颂苦难，要歌颂那个战胜苦难的自己…",
		contentEn:
			"Of course not… Give yourself credit for getting through it. The suffering doesn’t deserve the praise…",
		contentParts: [
			{
				text: "自然不会…不要歌颂苦难，要歌颂那个战胜苦难的自己…",
				textEn:
					"Of course not… Give yourself credit for getting through it. The suffering doesn’t deserve the praise…",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Mz1ezCE4k/",
			title: "如果一段痛苦的经历最终成就了你，你会感谢曾经伤害你的人吗？",
			titleEn:
				"If a painful experience helped make you who you are, would you thank the people who hurt you?",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Mz1ezCE4k.webp",
				alt: "如果一段痛苦的经历最终成就了你，你会感谢曾经伤害你的人吗？：视频封面",
				altEn:
					"Video cover: If a painful experience helped make you who you are, would you thank the people who hurt you?",
			},
		},
	},
	{
		id: "bilibili-BV1KfkdzbEP5",
		date: "2026-12-09T14:14:00+08:00",
		content: "咱就是说，不行的话，咱们游戏的代码用AI写吧……诡异的真的很像AI……",
		contentEn:
			"I mean, if all else fails, let’s get AI to write the game’s code…… It’s uncanny how much it already feels like AI……",
		contentParts: [
			{
				text: "咱就是说，不行的话，咱们游戏的代码用AI写吧……诡异的真的很像AI……",
				textEn:
					"I mean, if all else fails, let’s get AI to write the game’s code…… It’s uncanny how much it already feels like AI……",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1KfkdzbEP5/",
			title: "这谁能看出来是bug啊？",
			titleEn: "Who could even tell this was a bug?",
			poster: {
				src: "/assets/images/moments/bilibili-BV1KfkdzbEP5.webp",
				alt: "这谁能看出来是bug啊？：视频封面",
				altEn: "Video cover: Who could even tell this was a bug?",
			},
		},
	},
	{
		id: "bilibili-BV1WGkSziEtC",
		date: "2026-12-09T13:42:00+08:00",
		content: "乌梅干！",
		contentEn: "Dried plums!",
		contentParts: [
			{ text: "乌梅干！", textEn: "Dried plums!" },
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1WGkSziEtC/",
			title: "【扎啤小镇】我的世界以村民的的视角看玩家，玩家会不会很奇怪？",
			titleEn:
				"Draft Beer Town | How strange do Minecraft players look to a villager?",
			poster: {
				src: "/assets/images/moments/bilibili-BV1WGkSziEtC.webp",
				alt: "【扎啤小镇】我的世界以村民的的视角看玩家，玩家会不会很奇怪？：视频封面",
				altEn:
					"Video cover: Draft Beer Town | How strange do Minecraft players look to a villager?",
			},
		},
	},
	{
		id: "bilibili-BV1gaksz2EXN",
		date: "2026-12-09T12:20:00+08:00",
		content:
			"“我追随梦想，在这新时代…”\n时代的车轮无可阻挡。数学只是被碾过去了…仅此而已…",
		contentEn:
			"‘I follow my dreams in this new age…’\nThe wheels of history can’t be stopped. Mathematics just got run over… That’s all…",
		contentParts: [
			{
				text: "“我追随梦想，在这新时代…”",
				textEn: "‘I follow my dreams in this new age…’",
			},
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{
				text: "\n时代的车轮无可阻挡。数学只是被碾过去了…仅此而已…",
				textEn:
					"\nThe wheels of history can’t be stopped. Mathematics just got run over… That’s all…",
			},
			{ emoji: emoji.捏捏 },
			{ emoji: emoji.捏捏 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1gaksz2EXN/",
			title: "谨以此片，纪念数学浪漫时代的终结",
			titleEn: "In memory of the end of mathematics’ romantic era",
			poster: {
				src: "/assets/images/moments/bilibili-BV1gaksz2EXN.webp",
				alt: "谨以此片，纪念数学浪漫时代的终结：视频封面",
				altEn: "Video cover: In memory of the end of mathematics’ romantic era",
			},
		},
	},
	{
		id: "bilibili-dynamic-1279691527413563399",
		date: "2026-12-09T12:16:00+08:00",
		content: "哦对的对的",
		contentEn: "Oh, right, right",
		contentParts: [
			{ text: "哦对的对的\n", textEn: "Oh, right, right\n" },
			{ emoji: emoji.耶耶 },
			{ emoji: emoji.耶耶 },
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		],
		images: [
			{
				src: "/assets/images/moments/bilibili-dynamic-1279691527413563399.webp",
				width: 1280,
				height: 1591,
				alt: "关于「每天看红果，博士难毕业」的贴文截图",
				altEn:
					"Screenshot of a pun about watching Hongguo and struggling to finish a PhD",
				fit: "contain",
			},
		],
	},
	{
		id: "bilibili-BV1ZNCwzfEcE",
		date: "2026-12-09T12:11:00+08:00",
		content: "这让我如何绷住…气笑了…",
		contentEn:
			"How am I supposed to keep a straight face… I’m so annoyed I’m laughing…",
		contentParts: [
			{
				text: "这让我如何绷住…",
				textEn: "How am I supposed to keep a straight face…",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
			{ text: "气笑了…", textEn: " I’m so annoyed I’m laughing…" },
			{ emoji: emoji.伤心 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1ZNCwzfEcE/",
			title: "《出师表》，但诸葛亮使用了GPT-6.2-Sol",
			titleEn:
				"Memorial on Sending Out the Troops, but Zhuge Liang used GPT-6.2-Sol",
			poster: {
				src: "/assets/images/moments/bilibili-BV1ZNCwzfEcE.webp",
				alt: "《出师表》，但诸葛亮使用了GPT-6.2-Sol：视频封面",
				altEn:
					"Video cover: Memorial on Sending Out the Troops, but Zhuge Liang used GPT-6.2-Sol",
			},
		},
	},
	{
		id: "bilibili-BV1MNCAzUEk4",
		date: "2026-12-09T00:44:00+08:00",
		content: "Life Line…",
		contentEn: "Life Line…",
		contentParts: [
			{ text: "Life Line…", textEn: "Life Line…" },
			{ emoji: emoji.害羞 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1MNCAzUEk4/",
			title: "所有的東西都連起來了",
			titleEn: "Everything is connected",
			poster: {
				src: "/assets/images/moments/bilibili-BV1MNCAzUEk4.webp",
				alt: "所有的東西都連起來了：视频封面",
				altEn: "Video cover: Everything is connected",
			},
		},
	},
	{
		id: "bilibili-BV15xyxz4ERm",
		date: "2026-12-08T23:05:00+08:00",
		content: "已深度思考0秒（缓存命中）：这是好事儿啊",
		contentEn:
			"Thought deeply for 0 seconds (cache hit): This is a good thing.",
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV15xyxz4ERm/",
			title: "花5000块买一次跟峰哥共进午餐的机会是什么体验？",
			titleEn:
				"What’s it like paying 5,000 yuan to have lunch with Brother Feng?",
			poster: {
				src: "/assets/images/moments/bilibili-BV15xyxz4ERm.webp",
				alt: "花5000块买一次跟峰哥共进午餐的机会是什么体验？：视频封面",
				altEn:
					"Video cover: What’s it like paying 5,000 yuan to have lunch with Brother Feng?",
			},
		},
	},
	{
		id: "bilibili-BV1uk1izJEdU",
		date: "2026-12-08T22:44:00+08:00",
		content: "本质科举，本质八股",
		contentEn:
			"It’s the imperial exam and the eight-legged essay all over again.",
		contentParts: [
			{
				text: "本质科举，本质八股",
				textEn:
					"It’s the imperial exam and the eight-legged essay all over again.",
			},
			{ emoji: emoji.起床 },
			{ emoji: emoji.起床 },
			{ emoji: emoji.起床 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1uk1izJEdU/",
			title: "考公考编，正在吞噬这一代人的想象力",
			titleEn:
				"Civil service and public-sector exams are eating away at a generation’s imagination",
			poster: {
				src: "/assets/images/moments/bilibili-BV1uk1izJEdU.webp",
				alt: "考公考编，正在吞噬这一代人的想象力：视频封面",
				altEn:
					"Video cover: Civil service and public-sector exams are eating away at a generation’s imagination",
			},
		},
	},
	{
		id: "bilibili-BV1BdCbzzE8T",
		date: "2026-12-08T22:40:00+08:00",
		content: "为什么晚上总是有星星？为什么你的眼里总是亮晶晶\n这期好像串了",
		contentEn:
			"Why are there always stars at night? Why are your eyes always sparkling?\nI think the references got crossed in this episode",
		contentParts: [
			{
				text: "为什么晚上总是有星星？",
				textEn: "Why are there always stars at night?",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
			{
				text: "为什么你的眼里总是亮晶晶",
				textEn: " Why are your eyes always sparkling?",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{
				text: "\n这期好像串了",
				textEn: "\nI think the references got crossed in this episode",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1BdCbzzE8T/",
			title: "【大鸣王潮1566】新联邦Let's Go",
			titleEn: "Wuthering Waves 1566 | New Federation, Let’s Go",
			poster: {
				src: "/assets/images/moments/bilibili-BV1BdCbzzE8T.webp",
				alt: "【大鸣王潮1566】新联邦Let's Go：视频封面",
				altEn: "Video cover: Wuthering Waves 1566 | New Federation, Let’s Go",
			},
		},
	},
	{
		id: "bilibili-BV1UqkozaEPs",
		date: "2026-12-08T22:25:00+08:00",
		content:
			"实话实说，虽然一直在骂OpenAI的GPT，但是现在GPT降智的很大原因是因为各种安全审查导致的系统安全提示词像屎山一样积累…我现在新对话的系统提示词可以占到上下文的大概8%左右了，真的很夸张…而且系统提示词本来就要占用注意力，现在的大参数模型在Transformer优化不强的情况下，本来就注意力短缺… OpenAI的安全对齐纯纯就是污染模型能力…",
		contentEn:
			"Honestly, I complain about OpenAI’s GPT a lot, but I think a big reason it feels dumber now is that all those safety reviews have piled up a mountain of system safety prompts… In my new chats the system prompts can take up about 8% of the context. It’s a lot… System prompts already compete for attention, and today’s large models are short on it when their Transformers aren’t well optimized… OpenAI’s safety alignment is just getting in the way of what the model can do…",
		contentParts: [
			{
				text: "实话实说，虽然一直在骂OpenAI的GPT，但是现在GPT降智的很大原因是因为各种安全审查导致的系统安全提示词像屎山一样积累…我现在新对话的系统提示词可以占到上下文的大概8%左右了，真的很夸张…",
				textEn:
					"Honestly, I complain about OpenAI’s GPT a lot, but I think a big reason it feels dumber now is that all those safety reviews have piled up a mountain of system safety prompts… In my new chats the system prompts can take up about 8% of the context. It’s a lot…",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.气鼓鼓 },
			{
				text: "而且系统提示词本来就要占用注意力，现在的大参数模型在Transformer优化不强的情况下，本来就注意力短缺…",
				textEn:
					" System prompts already compete for attention, and today’s large models are short on it when their Transformers aren’t well optimized…",
			},
			{ emoji: emoji.擦泪 },
			{
				text: " OpenAI的安全对齐纯纯就是污染模型能力…",
				textEn:
					" OpenAI’s safety alignment is just getting in the way of what the model can do…",
			},
			{ emoji: emoji.捏捏 },
			{ emoji: emoji.捏捏 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1UqkozaEPs/",
			title: "AI公司的内部模型到底有多恐怖？两大AI巨头正在垄断科研？",
			titleEn:
				"How formidable are AI companies’ internal models? Are two AI giants monopolizing research?",
			poster: {
				src: "/assets/images/moments/bilibili-BV1UqkozaEPs.webp",
				alt: "AI公司的内部模型到底有多恐怖？两大AI巨头正在垄断科研？：视频封面",
				altEn:
					"Video cover: How formidable are AI companies’ internal models? Are two AI giants monopolizing research?",
			},
		},
	},
	{
		id: "bilibili-BV1Y5CwzXEMk",
		date: "2026-12-08T22:16:00+08:00",
		content:
			"振宇开播了，真的假的？我靠，真开播了…！！振宇哥哥怎么开始在简介叫妈妈了……这样不好帕…",
		contentEn:
			"Zhenyu’s streaming? For real? Damn, he really is…!! Why has Zhenyu started calling for Mom in the description…… That’s a bit much…",
		contentParts: [
			{
				text: "振宇开播了，真的假的？我靠，真开播了…！！",
				textEn: "Zhenyu’s streaming? For real? Damn, he really is…!!",
			},
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
			{ emoji: emoji.拔刀 },
			{ emoji: emoji.拔刀 },
			{
				text: "振宇哥哥怎么开始在简介叫妈妈了……",
				textEn: " Why has Zhenyu started calling for Mom in the description……",
			},
			{ emoji: emoji.我有个想法 },
			{ emoji: emoji.我有个想法 },
			{ emoji: emoji.疑惑 },
			{ text: "这样不好帕…", textEn: " That’s a bit much…" },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV1Y5CwzXEMk/",
			title: "【ZYL】挽昼，新生之结65000分/绝境库萨里库44730",
			titleEn: "ZYL | Wanzhou, 65,000 on 新生之结 / 44,730 on 绝境库萨里库",
			poster: {
				src: "/assets/images/moments/bilibili-BV1Y5CwzXEMk.webp",
				alt: "【ZYL】挽昼，新生之结65000分/绝境库萨里库44730：视频封面",
				altEn:
					"Video cover: ZYL | Wanzhou, 65,000 on 新生之结 / 44,730 on 绝境库萨里库",
			},
		},
	},
	{
		id: "bilibili-BV13qWu6GEKk",
		date: "2026-12-08T22:12:00+08:00",
		content:
			"问题是现在不管什么行业，招聘要求垂直经验的越来越离谱了...如果我什么都不干，我单纯是从现在世界QS前80的UTS本科毕业回国肯定也是没人要的...以及我以后去香港上了硕士，也是一样。这就是为什么我做这么多项目，这样才能一定程度上积累垂直经验吧",
		contentEn:
			"The problem is that employers in every industry are asking for absurd amounts of specialized experience these days... If I do nothing beyond finishing my bachelor’s at UTS, currently in the QS top 80, no one will want to hire me when I go back to China... And it’ll be the same after a master’s in Hong Kong. That’s why I do so many projects. They’re one way to build some specialized experience.",
		contentParts: [
			{
				text: "问题是现在不管什么行业，招聘要求垂直经验的越来越离谱了...",
				textEn:
					"The problem is that employers in every industry are asking for absurd amounts of specialized experience these days...",
			},
			{ emoji: emoji.擦泪 },
			{
				text: "如果我什么都不干，我单纯是从现在世界QS前80的UTS本科毕业回国肯定也是没人要的...以及我以后去香港上了硕士，也是一样。这就是为什么我做这么多项目，这样才能一定程度上积累垂直经验吧",
				textEn:
					" If I do nothing beyond finishing my bachelor’s at UTS, currently in the QS top 80, no one will want to hire me when I go back to China... And it’ll be the same after a master’s in Hong Kong. That’s why I do so many projects. They’re one way to build some specialized experience.",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		],
		media: {
			type: "bilibili",
			url: "https://www.bilibili.com/video/BV13qWu6GEKk/",
			title: "【万字报告】为什么有人毕业年薪百万，有人找不到工作？",
			titleEn:
				"In-depth report | Why do some graduates make a million yuan a year while others can’t find a job?",
			poster: {
				src: "/assets/images/moments/bilibili-BV13qWu6GEKk.webp",
				alt: "【万字报告】为什么有人毕业年薪百万，有人找不到工作？：视频封面",
				altEn:
					"Video cover: In-depth report | Why do some graduates make a million yuan a year while others can’t find a job?",
			},
		},
	},
];
