import type { MomentItem, SocialImage } from "@/types/personalPagesConfig";

const emoji = {
	威胁: {
		src: "/assets/emojis/moments/bili-2d34b1d87c650cbdc6947218c5a1ce1ac335ceed.png",
		alt: "[超辉夜姬表情包_威胁]",
		altEn: "Threatening",
	},
	冰淇淋: {
		src: "/assets/emojis/moments/bili-059e648b1d994e20e0c155549dee89035c032725.png",
		alt: "[鸣潮·共鸣与群星_冰淇淋]",
		altEn: "Ice cream",
	},
	哭了: {
		src: "/assets/emojis/moments/bili-7bb5280552ec6903593b24aeb5e33a177d01abae.png",
		alt: "[鸣潮·共鸣与群星_哭了]",
		altEn: "Crying",
	},
	害羞: {
		src: "/assets/emojis/moments/bili-a9c5c20f333922667c2d33817d726fddab7e1ac0.png",
		alt: "[鸣潮·共鸣与群星_害羞]",
		altEn: "Shy",
	},
	给你心心: {
		src: "/assets/emojis/moments/bili-ef0fcbd2f8fffc8d75f42ce63297116f2b604afb.webp",
		alt: "[鸣潮·致予新世界动态表情包_给你心心]",
		altEn: "Sending hearts",
	},
	擦泪: {
		src: "/assets/emojis/moments/bili-0a6e58cb619d06e2477cef783896ee441bde1eb5.png",
		alt: "[超辉夜姬表情包_擦泪]",
		altEn: "Wiping tears",
	},
	坐好了: {
		src: "/assets/emojis/moments/bili-342082c19d2ddad2e223283df839dd17864534c6.webp",
		alt: "[鸣潮·致予新世界动态表情包_坐好了]",
		altEn: "Sitting up straight",
	},
	"啊？": {
		src: "/assets/emojis/moments/bili-0e1f8ed486b16ea917c27aa8b18e12552e74bc35.webp",
		alt: "[鸣潮·致予新世界动态表情包_啊？]",
		altEn: "Huh?",
	},
	"说什么呢！": {
		src: "/assets/emojis/moments/bili-4e9230d000172902485f8c20e5afde07bed12e66.webp",
		alt: "[鸣潮·致予新世界动态表情包_说什么呢！]",
		altEn: "What are you saying?!",
	},
	"哇哦~": {
		src: "/assets/emojis/moments/bili-23b19246702e841f43fb28c307406bd3fbe54046.webp",
		alt: "[鸣潮·致予新世界动态表情包_哇哦~]",
		altEn: "Wow!",
	},
	wink: {
		src: "/assets/emojis/moments/bili-b95439da0173099dd57071093466471bad2b441c.png",
		alt: "[超辉夜姬表情包_wink]",
		altEn: "Winking",
	},
	气鼓鼓: {
		src: "/assets/emojis/moments/bili-c1948d3e34143b0b6598bb08b4bc57fb5bbe3e0c.png",
		alt: "[超辉夜姬表情包_气鼓鼓]",
		altEn: "Pouting",
	},
	开心: {
		src: "/assets/emojis/moments/bili-3fc93ceeb8b10cdb30248e5f28af8727eca5961e.png",
		alt: "[超辉夜姬表情包_开心]",
		altEn: "Happy",
	},
	委屈: {
		src: "/assets/emojis/moments/bili-ba40dda4747b6b697f495633391ae4ed62d2927f.webp",
		alt: "[鸣潮·致予新世界动态表情包_委屈]",
		altEn: "Feeling hurt",
	},
	可爱: {
		src: "/assets/emojis/moments/bili-cc8147ca49f68ce899657ffbd6455d5054f4e82e.png",
		alt: "[超辉夜姬表情包_可爱]",
		altEn: "Cute",
	},
	脸红: {
		src: "/assets/emojis/moments/bili-104e4718591cc9f0d14f9d0994244123f915e048.png",
		alt: "[超辉夜姬表情包_脸红]",
		altEn: "Blushing",
	},
	我想想: {
		src: "/assets/emojis/moments/bili-2b331730be67c15ebd7fae681d1e217f8e7e4861.png",
		alt: "[超辉夜姬表情包_我想想]",
		altEn: "Let me think",
	},
	灵魂出窍: {
		src: "/assets/emojis/moments/bili-d895473a51f163c6dea7cbcbaa594a1578342332.png",
		alt: "[超辉夜姬表情包_灵魂出窍]",
		altEn: "Soul leaving the body",
	},
	幽怨: {
		src: "/assets/emojis/moments/bili-f50d98190456d911b03d39de43b22ff421e4cd48-alpha.png",
		alt: "[超辉夜姬表情包_幽怨]",
		altEn: "A reproachful look",
	},
	拜托了: {
		src: "/assets/emojis/moments/bili-e026f713c7351a2d83f79e19fb7087701abe21b4.png",
		alt: "[超辉夜姬表情包_拜托了]",
		altEn: "Please",
	},
	应援: {
		src: "/assets/emojis/moments/bili-a60bc77881f71651dbbebc612746e06a92e33aae.png",
		alt: "[超辉夜姬表情包_应援]",
		altEn: "Cheering on",
	},
	转圈: {
		src: "/assets/emojis/moments/bili-df1de64ee460ea96a9bcdee3f8e088170ae0ca86.png",
		alt: "[鸣潮·共鸣与群星_转圈]",
		altEn: "Spinning",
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
} satisfies Record<string, SocialImage>;

// Derive the activity-feed captions from the same text that surrounds the stickers.
function caption(...contentParts: NonNullable<MomentItem["contentParts"]>) {
	const text = contentParts.filter((part) => "text" in part);
	return {
		content: text.map((part) => part.text).join(""),
		contentEn: text.map((part) => part.textEn ?? part.text).join(""),
		contentParts,
	};
}

function video(
	bvid: string,
	title: string,
	titleEn: string,
): Pick<MomentItem, "id" | "media"> {
	return {
		id: `bilibili-${bvid}`,
		media: {
			type: "bilibili",
			url: `https://www.bilibili.com/video/${bvid}/`,
			title,
			titleEn,
			poster: {
				src: `/assets/images/moments/bilibili-${bvid}.webp`,
				alt: `${title}：视频封面`,
				altEn: `Video cover: ${titleEn}`,
			},
		},
	};
}

// Bilibili publication times in Asia/Shanghai, December 11–13.
export const december13Moments: MomentItem[] = [
	{
		date: "2026-12-13T17:52:00+08:00",
		...caption(
			{
				text: "我不做辩论\n但我始终认为：\n我们不能拿未经生活消磨的友情，去比较已经历尽生活磨损的爱情。 这并不公平。",
				textEn:
					"I don’t do debates.\nBut I’ve always believed this.\nYou can’t take a friendship that everyday life has yet to wear down and compare it with a love that’s already weathered all that life can throw at it. That’s hardly fair.",
			},
			{ emoji: emoji.威胁 },
			{
				text: "\n家庭的本质，不是两个相爱的人住在一起，而是两个愿意为彼此承担人生重量的人，决定不再独自面对世界。",
				textEn:
					"\nIt takes more than two people in love living under one roof to make a family. It takes two people willing to shoulder the weight of each other’s lives, who decide they’ll never have to face the world alone again.",
			},
			{ emoji: emoji.冰淇淋 },
			{
				text: "\n而且，如果我选择了正方，似乎从一开始就在为爱情的失败做准备，能不能允许我也偶尔期待一下爱的成功？",
				textEn:
					"\nAnd if I argued for the motion, it’d feel like I was bracing for love to fail from the very start. Can’t I let myself hope, just once in a while, that love might work out?",
			},
			{ emoji: emoji.哭了 },
			{ emoji: emoji.哭了 },
			{
				text: "请允许我遇见一个人，漫长的时间后依然喜欢和欣赏她，愿意把有限的一生分她一半\n\n其实，我并不认为婚姻天然比友情高贵，也非常支持那些没有婚恋需求的人与挚友共度余生。\n但如果你问我个人更向往哪一种生活，我依然会选择婚姻。\n或许我觉得，爱情最动人的归宿，或许就是有一天，我们终于有了共同的日常。",
				textEn:
					"Please let me meet someone I’ll still like and admire after all those years, someone I’d gladly give half of my one short life to.\n\nI don’t think marriage is inherently nobler than friendship. I’m all for people who don’t want romance or marriage spending the rest of their lives with a close friend.\nBut if you ask me what kind of life I want for myself, I’d still choose marriage.\nMaybe, to me, the most moving part of falling in love is that one day, we finally get to share the ordinary, everyday things.",
			},
			{ emoji: emoji.害羞 },
			{ emoji: emoji.害羞 },
			{
				text: "\n而这份感情究竟叫作爱情还是友情……我不知道但我愿意去追寻",
				textEn:
					"\nAnd whether to call that feeling love or friendship… I don’t know. But I want to go looking for it.",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1NgkBzuEqw",
			"和好朋友组建家庭会不会比婚姻更好 | 2026bilibili老友赛",
			"Would starting a family with a close friend be better than getting married? | 2026 Bilibili Old Friends Debate",
		),
	},
	{
		date: "2026-12-13T12:13:00+08:00",
		...caption(
			{
				text: "？？！谁™说OpenAI的数学部门解散了的？？！",
				textEn: "??! Who the hell said OpenAI’s math team had disbanded??!",
			},
			{ emoji: emoji.坐好了 },
			{ emoji: emoji.坐好了 },
			{
				text: "我真的不行了吧，一天眩晕瘫坐几十次……Github快变成宗门斗法的地方了……",
				textEn:
					"I really can’t anymore. I get dizzy and have to sit down dozens of times a day… GitHub’s turning into a battleground for rival cultivation sects…",
			},
			{ emoji: emoji["啊？"] },
			{ emoji: emoji["啊？"] },
		),
		...video(
			"BV1bsyMzPERS",
			"只用了145页！OpenAI给出黎曼猜想的全新证明，数学家终于能读懂了？",
			"Just 145 pages! Can mathematicians finally read OpenAI’s new proof of the Riemann hypothesis?",
		),
	},
	{
		date: "2026-12-13T12:08:00+08:00",
		...caption(
			{
				text: "这下知道为什么古代皇帝昏庸了",
				textEn: "Now I get why so many emperors were such lousy rulers.",
			},
			{ emoji: emoji["说什么呢！"] },
			{ emoji: emoji["说什么呢！"] },
		),
		...video(
			"BV1v9CszsE3P",
			"Gemini对用户的谄媚程度by bike：",
			"How much Gemini flatters its users, by bike",
		),
	},
	{
		date: "2026-12-13T11:04:00+08:00",
		...caption(
			{
				text: "这才是 ChatGPT Astra的正确用法，而不是证明黎曼猜想和破解密码学……",
				textEn:
					"Now THIS is what ChatGPT Astra is for. The Riemann hypothesis and cracking cryptography can wait…",
			},
			{ emoji: emoji["哇哦~"] },
			{ emoji: emoji["哇哦~"] },
		),
		...video(
			"BV1YPywzWEnH",
			"眩晕瘫坐，GPT6.3输入一张正面奶龙照最终输出一亿奶龙，拼尽全力，可以绷住。6.3Astra3D建模能力测试",
			"I felt dizzy and had to sit down. One front-facing photo of Nailoong in, 100 million Nailoongs out. Trying to keep a straight face while testing GPT-6.3 Astra’s 3D modeling",
		),
	},
	{
		date: "2026-12-13T02:02:00+08:00",
		...caption(
			{
				text: "虽然讲的很基础简单，但这次，谷歌伟大无需多言！😘",
				textEn:
					"It’s a very basic intro, but this time, Google, your greatness speaks for itself! 😘",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
		),
		...video(
			"BV1DYkozNEhV",
			"AI Harness 速成课",
			"A crash course in AI harnesses",
		),
	},
	{
		date: "2026-12-13T02:00:00+08:00",
		...caption(
			{
				text: "体现出Windows沙箱的重要性了……任何国产流氓软件，我都只会在沙箱里面临时运行一次……",
				textEn:
					"This is why Windows Sandbox matters… If I have to run some sketchy Chinese software, I’ll only run it once, inside the sandbox…",
			},
			{ emoji: emoji.wink },
			{ emoji: emoji.wink },
			{
				text: "千万不要相信任何非开源的国产软件啊！！！",
				textEn: "Don’t ever trust closed-source software from China!!!",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		),
		...video(
			"BV1C2yAzCEdf",
			"这种bug是属于人类的艺术品！把所有人都骗过了的bug？！",
			"This bug is a work of art! How did it fool everyone?!",
		),
	},
	{
		date: "2026-12-13T01:54:00+08:00",
		...caption({ text: "是的娅……", textEn: "Yup…" }, { emoji: emoji.开心 }),
		...video(
			"BV16BkUzfEsT",
			"一生气就不说话的性格，我是不会改的。",
			"I go quiet when I get angry, and I’m keeping it that way.",
		),
	},
	{
		date: "2026-12-12T23:19:00+08:00",
		...caption(
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.委屈 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1HbywzTEn6",
			"我真的会因为一句话反复琢磨很久，会因为一个语气突然变得沉默，也会因为对方没有及时回应，就开始怀疑是不是自己哪里做得不好。",
			"I really do turn a single remark over in my mind for ages. A change in tone can make me go quiet, and a late reply can make me wonder what I did wrong.",
		),
	},
	{
		date: "2026-12-12T20:46:00+08:00",
		...caption(
			{
				text: "梁文锋老师，我还记得你",
				textEn: "Mr. Liang Wenfeng, I still remember you.",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1L6ywzfE4t",
			"肥鱼救父？梁文锋如何逃出无人区、创立DeepSeek？【网络狠人124】",
			"Big Fish to the rescue? How Liang Wenfeng ventured into uncharted territory and founded DeepSeek | Internet Mavericks 124",
		),
	},
	{
		date: "2026-12-12T15:27:00+08:00",
		...caption(
			{
				text: "我来，我选择反方。\n我认可正方为女性争取追求成功的权利，但我更希望反方能够为女性保留不追求成功的自由。\n真正的独立，不是从渴望被爱走向渴望成功，而是拥有决定自己究竟渴望什么的权利。\n我们不该为了证明少女也有征服世界的野心，就否认她在某个寻常的黄昏，也曾真切地想念过一个人。\n少女可以心怀山海，亦可以心怀一人。",
				textEn:
					"I’ll take this one. I’m arguing against the motion.\nI applaud the other side for defending women’s right to pursue success. What I want even more is for our side to defend their freedom to choose otherwise.\nTrue independence means getting to decide what you really want. Trading the desire to be loved for the desire to succeed doesn’t give you that freedom.\nWe shouldn’t have to deny that a girl once spent an ordinary evening missing someone terribly just to prove she has the ambition to conquer the world.\nA girl can hold mountains and seas in her heart. She can also hold one person dear.",
			},
			{ emoji: emoji.给你心心 },
			{
				text: "\n两者皆不卑微，皆不必辩解。",
				textEn: "\nThere’s no shame in either. Neither needs defending.",
			},
			{ emoji: emoji.可爱 },
		),
		...video(
			"BV1x61XzREmB",
			"成功是不是真正的少女心事 I 2026bilibili老友赛",
			"Is success what’s really on a girl’s mind? | 2026 Bilibili Old Friends Debate",
		),
	},
	{
		date: "2026-12-12T15:03:00+08:00",
		...caption(
			{ text: "啊？？！", textEn: "Huh??!" },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.脸红 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1zvCEzVE6F",
			"我们给Harness的「效率」写了篇Paper！【MM请开麦】",
			"We wrote a paper on harness efficiency! | MiniMax on the Mic",
		),
	},
	{
		date: "2026-12-12T14:57:00+08:00",
		...caption(
			{
				text: "我真的怕了，求你了……",
				textEn: "I’m genuinely scared. Please, I’m begging you…",
			},
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.幽怨 },
		),
		...video(
			"BV1vfC4zfExa",
			"够童TV之肥鱼嘉豪炫压抑这一块",
			"Goutong TV — Feiyu Jiahao shows off how repressed he is",
		),
	},
	{
		date: "2026-12-12T14:49:00+08:00",
		...caption(
			{
				text: "兰博，你绝对无法想象我看到了什么…",
				textEn: "Rambo, you’ll never guess what I just saw…",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		),
		...video(
			"BV1M21Pz4EmN",
			"神爱世人，那神人呢？",
			"God loves the world. What about the weirdos?",
		),
	},
	{
		date: "2026-12-12T12:58:00+08:00",
		...caption(
			{ text: "豆包优势局…", textEn: "Doubao has the advantage here…" },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
			{ text: "豆包主场来了", textEn: "Now we’re on Doubao’s home turf." },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1HWCtzkEzD",
			"我让8个ai比谁能写出bug最多的代码！｜AI算法对抗大赛第14集 电梯埋雷",
			"I challenged eight AIs to write the buggiest code! | AI Algorithm Showdown 14, Elevator Sabotage",
		),
	},
	{
		date: "2026-12-12T12:31:00+08:00",
		...caption(
			{ text: "莉莉可爱死了娅……！！", textEn: "Lili’s too cute…!!" },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
		),
		...video("BV1VRCez1Exn", "再靠近一点点！", "Just a little closer!"),
	},
	{
		id: "bilibili-dynamic-1280803704916672546",
		date: "2026-12-12T12:12:00+08:00",
		...caption(
			{ text: "哇，流萤你来了娅", textEn: "Wow, Firefly, you’re here!" },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ text: "开门角色欸！", textEn: "And you’re kicking things off!" },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
		),
		media: {
			type: "link",
			url: "https://www.bilibili.com/video/BV1DACxzEEy1/",
			label: "《崩坏：星穹铁道》无名太空狂想：「流萤•末光」",
			labelEn:
				"Honkai: Star Rail | A Nameless Space Rhapsody — Firefly, Last Light",
		},
		images: [
			{
				src: "/assets/images/moments/bilibili-dynamic-1280803704916672546-1.webp",
				alt: "流萤与蓝色光翼的横版插画",
				altEn: "Firefly surrounded by glowing blue wings",
				fit: "contain",
				width: 2560,
				height: 1440,
			},
			{
				src: "/assets/images/moments/bilibili-dynamic-1280803704916672546-2.webp",
				alt: "《崩坏：星穹铁道》流萤·末光方形海报",
				altEn: "Square Honkai: Star Rail poster for Firefly, Last Light",
				fit: "contain",
				width: 2000,
				height: 2000,
			},
		],
	},
	{
		date: "2026-12-12T01:15:00+08:00",
		...caption({ emoji: emoji.威胁 }, { emoji: emoji.威胁 }),
		...video(
			"BV1RLCszHELz",
			"其实我也想有人找我聊天",
			"I wish someone would start a conversation with me, too",
		),
	},
	{
		date: "2026-12-12T00:57:00+08:00",
		...caption(
			{
				text: "原来强化学习还能这样用吗…？？？？",
				textEn: "Wait, you can use reinforcement learning for this…????",
			},
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
		),
		...video(
			"BV1EvkZzXE9h",
			"强化学习行走测试：马桶vs冰箱",
			"Reinforcement learning walk test — toilet vs. fridge",
		),
	},
	{
		date: "2026-12-12T00:53:00+08:00",
		...caption({ text: "傻逼。", textEn: "Fucking idiot." }),
		...video(
			"BV1mxCFzqELh",
			"钟晨瑶紧急道歉，对不起粉丝",
			"Zhong Chenyao apologizes to fans",
		),
	},
	{
		date: "2026-12-12T00:19:00+08:00",
		...caption(
			{
				text: "干得漂亮，早该整治了……AI只是工具而已，虽然不排斥这种二创形象，但是到处留着鱼八股真的很难受……",
				textEn:
					"Well done. This was long overdue… AI’s just a tool. I don’t mind this kind of fan art, but seeing the same formulaic fish posts everywhere is getting painful…",
			},
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
			{ emoji: emoji.wink },
		),
		...video(
			"BV19KCEzAEcv",
			'关于AI"大肥鱼"，你们的反馈我们收到了！',
			"We heard your feedback on the AI “Big Fish”!",
		),
	},
	{
		date: "2026-12-11T23:04:00+08:00",
		...caption(
			{ text: "日常罢了…", textEn: "Just another day…" },
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
			{ emoji: emoji.wink },
		),
		...video("BV14wCHzYEDk", "我和我的兄弟belike：", "Me and my bro be like…"),
	},
	{
		date: "2026-12-11T21:52:00+08:00",
		...caption(
			{
				text: "是这样的，国内大多数大学都已经完全无法适应时代了，尤其是适应AI时代…包括我正在读的国际大学，其实也是如此。如果只学学校里的东西，往后根本没有出路啊…",
				textEn:
					"Exactly. Most universities in China haven’t kept up with the times, especially with AI… Honestly, the international university I go to is much the same. If you only learn what they teach you in class, where does that leave you once you graduate? Nowhere…",
			},
			{ emoji: emoji.威胁 },
			{
				text: "一起来做好玩的项目吧",
				textEn: "Come build fun projects with me!",
			},
			{ emoji: emoji.开心 },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1ZTCszdEnm",
			"为何AI让所有专业都变成了“钻木取火”？大学教育真的落后吗？【梗外之音23】",
			"Why has AI turned every major into “making fire with sticks”? Is higher education really that far behind? | Beyond the Meme 23",
		),
	},
	{
		id: "bilibili-dynamic-1280572528323985472",
		date: "2026-12-11T21:15:00+08:00",
		...caption(
			{
				text: "沃德天哪...流萤！！好看娅",
				textEn: "Oh my gosh... Firefly!! So pretty!",
			},
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.给你心心 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.擦泪 },
			{ emoji: emoji.应援 },
			{ emoji: emoji.应援 },
			{ emoji: emoji.转圈 },
			{ emoji: emoji.转圈 },
		),
		media: {
			type: "link",
			url: "https://t.bilibili.com/1280572528323985472",
			label: "无名底片 | 流萤",
			labelEn: "Nameless Film | Firefly",
		},
		images: [
			{
				src: "/assets/images/moments/bilibili-dynamic-1280572528323985472.webp",
				alt: "「无名底片」流萤竖版海报",
				altEn: "Vertical Firefly poster from Nameless Film",
				fit: "contain",
				width: 1080,
				height: 1920,
			},
		],
	},
	{
		date: "2026-12-11T18:41:00+08:00",
		...caption(
			{ text: "………吓哭我了", textEn: "………That scared me to tears." },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.灵魂出窍 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV13ukvzGEvr",
			"东亚家庭的怪逻辑：小事毁一生，大事忍一忍",
			"The strange logic of East Asian families — small things ruin your life, big things you just put up with",
		),
	},
	{
		date: "2026-12-11T18:31:00+08:00",
		...caption(
			{ text: "哈哈哈哈，笑话🤣🤣", textEn: "Hahaha, what a joke 🤣🤣" },
			{ emoji: emoji.开心 },
		),
		...video(
			"BV1SDCzzXEzc",
			"列车回旋镖还是来了，26名乘客遇难，为何安全锤总是难被拿起",
			"A train tragedy comes back to haunt us. 26 passengers died. Why is it so hard to reach for an emergency hammer?",
		),
	},
	{
		date: "2026-12-11T18:25:00+08:00",
		...caption(
			{ text: "强强？！！", textEn: "Wait, it’s that good?!!" },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.拜托了 },
			{ emoji: emoji.脸红 },
		),
		...video(
			"BV1uUW36kEpC",
			"发布MotionHarness：完全免费的全流程AI动效套件",
			"Introducing MotionHarness, a completely free AI motion design suite from start to finish",
		),
	},
	{
		date: "2026-12-11T13:42:00+08:00",
		...caption(
			{
				text: "我Chovy，我的14代i9怎么天天出事啊？军书十二卷，卷卷有爷名是吧……",
				textEn:
					"Chovy here. Why does something keep going wrong with my 14th-gen i9? Twelve scrolls of conscription orders, and Dad’s name is on every single one, huh…",
			},
			{ emoji: emoji.伤心 },
			{ emoji: emoji.伤心 },
			{ emoji: emoji.擦泪 },
		),
		...video(
			"BV1JMCLzNELJ",
			"英特尔又翻车！超线程延迟无修复计划，华硕关闭超线程教程",
			"Intel stumbles again. No fix planned for Hyper-Threading latency, plus how to disable it on ASUS boards",
		),
	},
	{
		date: "2026-12-11T13:29:00+08:00",
		...caption(
			{ text: "太荒谬了……", textEn: "This is ridiculous…" },
			{ emoji: emoji.威胁 },
			{ emoji: emoji.威胁 },
			{
				text: "\n别说自己是AI圈，太魔怔了……",
				textEn:
					"\nPlease stop saying you’re part of the AI community. You’re way too far gone…",
			},
			{ emoji: emoji.气鼓鼓 },
			{ emoji: emoji.气鼓鼓 },
		),
		...video(
			"BV13F1SzxEz6",
			"大肥鱼再度整活！因Al网暴真人！？",
			"Big Fish is at it again! Harassing a real person over AI?!",
		),
	},
	{
		date: "2026-12-11T12:43:00+08:00",
		...caption(
			{
				text: "傻逼玩意依旧吃屎赶不上热乎的🤣🤣",
				textEn:
					"These idiots couldn’t even get to a pile of shit while it was still warm 🤣🤣",
			},
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV17LC7zMETD",
			"我国将建立全国统一的数字人身份标识体系",
			"China to establish a unified national identification system for digital humans",
		),
	},
	{
		date: "2026-12-11T12:20:00+08:00",
		...caption(
			{
				text: "笑嘻了…🤣🤣🤣时代笑话一则",
				textEn: "Lmao… 🤣🤣🤣 A joke for the ages.",
			},
			{ emoji: emoji.加油 },
			{ emoji: emoji.加油 },
			{ text: "\n这是好事啊.jpg ", textEn: "\nThis is a good thing.jpg " },
			{ emoji: emoji.我想想 },
			{ emoji: emoji.我想想 },
		),
		...video(
			"BV1gNbv6ZEyt",
			"“我用免费版豆包研究数学，发现你在吹嘘AI”",
			"“I used the free version of Doubao to do math research and realized you’re overhyping AI”",
		),
	},
];
