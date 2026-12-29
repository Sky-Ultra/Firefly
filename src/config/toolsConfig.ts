export interface ToolText {
	zh: string;
	en: string;
}

export interface ToolItem {
	name: string;
	description: ToolText;
	category: ToolText;
	icon: string;
	image?: string;
	href: string;
	accent: string;
	tags: ToolText[];
	spotlight?: boolean;
}

export const personalTools: ToolItem[] = [
	{
		name: "花迹乘风 · Petalwake",
		description: {
			zh: "骑扫帚穿行岛屿，寻找宝物，落在塔顶投递包裹。",
			en: "Fly a broom across the island, find treasures and land on towers to deliver parcels.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:flight-rounded",
		image: "/Petalwake/cover.webp",
		href: "/Petalwake/",
		accent: "#dca939",
		tags: [
			{ zh: "3D 飞行", en: "3D flight" },
			{ zh: "桌面浏览器", en: "Desktop browser" },
		],
		spotlight: true,
	},
	{
		name: "Rhine Genshin",
		description: {
			zh: "提瓦特旅途档案：以三维档案阵列，选编原神任务、人物、典籍与旅途摘句。",
			en: "A 3D Teyvat archive: an unofficial selection of Genshin quests, characters, books and travel quotes.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:inventory-2-rounded",
		image: "/RhineGenshin/icons/icon-192.png",
		href: "/RhineGenshin/",
		accent: "#dca939",
		tags: [
			{ zh: "Web", en: "Web" },
			{ zh: "3D 档案", en: "3D archive" },
			{ zh: "PWA", en: "PWA" },
		],
		spotlight: true,
	},
	{
		name: "拾页 · 文档分享图",
		description: {
			zh: "把 Word、Markdown 和纯文本排成分享海报、全文长图或手机竖屏图。封面和落款都由你定。",
			en: "Turn Word, Markdown and text files into posters, long images or phone pages. Choose your own cover and byline.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:description-outline-rounded",
		image: "/Paperlight/mark.svg",
		href: import.meta.env?.DEV ? "/Paperlight/index.html" : "/Paperlight/",
		accent: "#cb3b70",
		tags: [
			{ zh: "文档转图", en: "Document to image" },
			{ zh: "本地处理", en: "On-device" },
		],
	},
	{
		name: "知校 · 中国高校图鉴",
		description: {
			zh: "按校名、城市或学科查找高校，看看历年排名，最多可同时对比四所院校。",
			en: "Find universities by name, city or subject, explore past rankings and compare up to four schools.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:school-rounded",
		image: "/UniversityChoice/zhixiao.svg",
		href: "/UniversityChoice/",
		accent: "#b73160",
		tags: [
			{ zh: "高校查询", en: "University search" },
			{ zh: "院校对比", en: "Compare schools" },
		],
	},
	{
		name: "驾照通 · C2 科目一",
		description: {
			zh: "练习 C2 科目一公开题库和原创题，参加限时模考，复习错题和收藏。",
			en: "Practice public and original C2 theory questions, take timed mock exams, and review mistakes and bookmarks.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:directions-car-rounded",
		image: "/DriveLicense/hero.png",
		href: "/DriveLicense/",
		accent: "#6683f2",
		tags: [
			{ zh: "驾考练习", en: "Driving theory" },
			{ zh: "模拟考试", en: "Mock exams" },
		],
	},
	{
		name: "Rhine Wuwa",
		description: {
			zh: "索拉里斯鸣潮档案终端：在三维档案阵列中，阅读潮汐、伴星任务与世界档案。",
			en: "A Solaris archive terminal for Wuthering Waves: explore main quests, companion stories and world records in a 3D archive.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:inventory-2-rounded",
		image: "/RhineWuwa/icons/icon-192.png",
		href: "/RhineWuwa/",
		accent: "#63b4a4",
		tags: [
			{ zh: "Web", en: "Web" },
			{ zh: "3D 档案", en: "3D archive" },
			{ zh: "PWA", en: "PWA" },
		],
	},
	{
		name: "Rhine ZZZ",
		description: {
			zh: "新艾利都绝区零档案终端：整理剧情、代理人和城市见闻，支持检索、收藏与阅读足迹。",
			en: "A New Eridu archive terminal for Zenless Zone Zero, with stories, agents and city records, search, bookmarks and reading history.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:inventory-2-rounded",
		image: "/RhineZZZ/icons/icon-192.png",
		href: "/RhineZZZ/",
		accent: "#d4a546",
		tags: [
			{ zh: "Web", en: "Web" },
			{ zh: "3D 档案", en: "3D archive" },
			{ zh: "PWA", en: "PWA" },
		],
	},
	{
		name: "Sticker website",
		description: {
			zh: "贴点照片贴纸工作台：上传照片，添加贴纸与文字，在浏览器内编辑并导出高清图片。",
			en: "Tiedian photo and sticker studio: add photos, stickers and text, edit in your browser and export high-resolution images.",
		},
		category: { zh: "本人项目", en: "My project" },
		icon: "material-symbols:photo-camera-rounded",
		image: "/Stickerwebsite/assets/favicon.svg",
		href: "/Stickerwebsite/",
		accent: "#e75d3b",
		tags: [
			{ zh: "Web", en: "Web" },
			{ zh: "照片贴纸", en: "Photo stickers" },
			{ zh: "本地处理", en: "On-device" },
		],
	},
	{
		name: "思想之间 · 哲学倾向测试",
		description: {
			zh: "从自由、正义与自我出发，通过答题遇见哲学家，获得一份个人阅读单。",
			en: "Explore freedom, justice and the self through a philosophy quiz, then meet a thinker and discover what to read next.",
		},
		category: {
			zh: "本人项目",
			en: "My project",
		},
		icon: "material-symbols:book-2-rounded",
		image: "/PhilosophyTest/assets/mark.svg",
		href: "/PhilosophyTest/",
		accent: "#293ca2",
		tags: [
			{
				zh: "哲学",
				en: "Philosophy",
			},
			{
				zh: "互动测试",
				en: "Interactive quiz",
			},
		],
	},
	{
		name: "轻件 · 本地媒体工具",
		description: {
			zh: "在浏览器里压缩视频、图片和音频，也可以一键去除图片白底。媒体文件留在本机。",
			en: "Compress video, images and audio, or remove a white background. Media stays on your device.",
		},
		icon: "material-symbols:perm-media-rounded",
		image: "/MediaWorkbench/mark.svg",
		href: "/MediaWorkbench/",
		accent: "#29796b",
		tags: [
			{
				zh: "媒体处理",
				en: "Media tools",
			},
			{
				zh: "本地处理",
				en: "On-device",
			},
		],
		category: {
			zh: "本人项目",
			en: "My project",
		},
	},
	{
		name: "碰撞！",
		description: {
			zh: "把物理量放上画布，拼出公式，看轨道、场线、波与粒子随参数运动。",
			en: "Combine quantities on a canvas and watch orbits, fields, waves and particles react to your inputs.",
		},
		icon: "material-symbols:science-rounded",
		image: "/PhysicsCollision/icon.svg",
		href: "/PhysicsCollision/",
		accent: "#687bd6",
		tags: [
			{
				zh: "物理实验",
				en: "Physics lab",
			},
			{
				zh: "互动模拟",
				en: "Simulation",
			},
		],
		category: {
			zh: "本人项目",
			en: "My project",
		},
	},
	{
		name: "候潮小馆",
		description: {
			zh: "在青岬港经营一家候船餐馆。看船期、备好饭，在旅人登船前端上热菜。",
			en: "Run a ferry-side diner in Qingjia Harbor. Check the sailings and serve a hot meal before your guests board.",
		},
		icon: "material-symbols:restaurant-rounded",
		image: "/HouchaoHarbor/favicon.svg",
		href: "/HouchaoHarbor/",
		accent: "#427e7b",
		tags: [
			{
				zh: "经营模拟",
				en: "Management sim",
			},
			{
				zh: "本地存档",
				en: "Local saves",
			},
		],
		category: {
			zh: "本人项目",
			en: "My project",
		},
	},
];

export const thirdPartyTools: ToolItem[] = [
	{
		name: "Tabby",
		description: {
			zh: "把本地 Shell、SSH 连接和终端配置收进同一个工作窗口。",
			en: "Keep local shells, SSH connections and terminal profiles in one workspace.",
		},
		category: { zh: "终端", en: "Terminal" },
		icon: "material-symbols:terminal-rounded",
		href: "https://tabby.sh/",
		accent: "#38bdf8",
		tags: [
			{ zh: "SSH", en: "SSH" },
			{ zh: "Shell", en: "Shell" },
		],
	},
	{
		name: "ShareX",
		description: {
			zh: "截图、录屏、文字识别与分享，让屏幕上的信息更容易整理。",
			en: "Capture, record, recognize text and share what is on your screen.",
		},
		category: { zh: "截图", en: "Capture" },
		icon: "material-symbols:photo-camera-rounded",
		href: "https://getsharex.com/",
		accent: "#22c55e",
		tags: [
			{ zh: "Windows", en: "Windows" },
			{ zh: "OCR", en: "OCR" },
		],
	},
	{
		name: "Raycast",
		description: {
			zh: "从键盘启动应用、搜索内容，通过扩展串联日常操作。",
			en: "Launch apps, find things and connect everyday tasks through keyboard shortcuts and extensions.",
		},
		category: { zh: "启动器", en: "Launcher" },
		icon: "material-symbols:keyboard-command-key",
		href: "https://www.raycast.com/",
		accent: "#ef4444",
		tags: [
			{ zh: "快捷操作", en: "Shortcuts" },
			{ zh: "扩展", en: "Extensions" },
		],
	},
	{
		name: "Obsidian",
		description: {
			zh: "用本地 Markdown 笔记、双向链接和图谱慢慢建立自己的知识库。",
			en: "Build a personal knowledge base with local Markdown notes, backlinks and a graph view.",
		},
		category: { zh: "知识管理", en: "Knowledge" },
		icon: "material-symbols:book-2-rounded",
		href: "https://obsidian.md/",
		accent: "#8b5cf6",
		tags: [
			{ zh: "Markdown", en: "Markdown" },
			{ zh: "本地笔记", en: "Local notes" },
		],
	},
	{
		name: "VS Code",
		description: {
			zh: "代码编辑、调试与终端融在一起，按需要扩展开发工作台。",
			en: "Edit code, debug and use a terminal in an extensible development workspace.",
		},
		category: { zh: "编辑器", en: "Editor" },
		icon: "material-symbols:code-blocks-rounded",
		href: "https://code.visualstudio.com/",
		accent: "#3b82f6",
		tags: [
			{ zh: "代码", en: "Code" },
			{ zh: "调试", en: "Debugging" },
		],
	},
	{
		name: "Neovim",
		description: {
			zh: "在终端里编辑代码，用配置和插件打磨顺手的键盘工作流。",
			en: "Edit in the terminal and shape a keyboard workflow with configuration and plugins.",
		},
		category: { zh: "编辑器", en: "Editor" },
		icon: "material-symbols:terminal-rounded",
		href: "https://neovim.io/",
		accent: "#10b981",
		tags: [
			{ zh: "终端", en: "Terminal" },
			{ zh: "Vim", en: "Vim" },
		],
	},
	{
		name: "Docker Desktop",
		description: {
			zh: "构建和运行容器，在本地组织应用及它依赖的服务。",
			en: "Build and run containers, and manage your app's supporting services locally.",
		},
		category: { zh: "容器开发", en: "Containers" },
		icon: "simple-icons:docker",
		href: "https://www.docker.com/products/docker-desktop/",
		accent: "#0ea5e9",
		tags: [
			{ zh: "Container", en: "Container" },
			{ zh: "CLI", en: "CLI" },
		],
	},
	{
		name: "Figma",
		description: {
			zh: "在协作画布里设计界面、连接交互原型并分享设计稿。",
			en: "Design interfaces, connect interactive prototypes and share work on a collaborative canvas.",
		},
		category: { zh: "设计", en: "Design" },
		icon: "simple-icons:figma",
		href: "https://www.figma.com/",
		accent: "#f97316",
		tags: [
			{ zh: "UI", en: "UI" },
			{ zh: "原型", en: "Prototypes" },
		],
	},
	{
		name: "1Password",
		description: {
			zh: "集中保管密码、通行密钥与重要资料，需要时随手取用。",
			en: "Keep passwords, passkeys and important information together, ready when you need them.",
		},
		category: { zh: "密码管理", en: "Passwords" },
		icon: "material-symbols:shield-lock-rounded",
		href: "https://1password.com/",
		accent: "#2563eb",
		tags: [
			{ zh: "密码库", en: "Vault" },
			{ zh: "通行密钥", en: "Passkeys" },
		],
	},
	{
		name: "Notion",
		description: {
			zh: "把笔记、数据库与项目页面放在一起，整理个人或团队资料。",
			en: "Organize personal or team information with notes, databases and project pages.",
		},
		category: { zh: "工作空间", en: "Workspace" },
		icon: "simple-icons:notion",
		href: "https://www.notion.com/",
		accent: "#64748b",
		tags: [
			{ zh: "笔记", en: "Notes" },
			{ zh: "数据库", en: "Databases" },
		],
	},
	{
		name: "Warp",
		description: {
			zh: "用命令块和 AI 辅助组织终端操作，连接开发过程中的任务。",
			en: "Organize terminal work with command blocks and AI assistance for development tasks.",
		},
		category: { zh: "开发终端", en: "Dev terminal" },
		icon: "material-symbols:auto-awesome-rounded",
		href: "https://www.warp.dev/",
		accent: "#a855f7",
		tags: [
			{ zh: "命令行", en: "CLI" },
			{ zh: "AI", en: "AI" },
		],
	},
	{
		name: "Arc Browser",
		description: {
			zh: "用侧边栏、空间和分屏组织网页，为不同任务留好浏览位置。",
			en: "Organize browsing with a sidebar, spaces and split views for different tasks.",
		},
		category: { zh: "浏览器", en: "Browser" },
		icon: "material-symbols:public",
		href: "https://arc.net/",
		accent: "#ec4899",
		tags: [
			{ zh: "标签空间", en: "Spaces" },
			{ zh: "分屏", en: "Split view" },
		],
	},
];
