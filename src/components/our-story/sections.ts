interface StorySection {
	id: string;
	title: string;
	icon: string;
}

interface Feature extends StorySection {
	description: string;
	tone: string;
	private?: boolean;
}

export const sections: Feature[] = [
	{
		id: "memories",
		title: "点点滴滴",
		description: "收藏照片、文字与每个值得记住的小瞬间",
		icon: "mdi:camera-outline",
		tone: "peach",
	},
	{
		id: "affinity",
		title: "心有灵犀",
		description: "每天一个小问题，彼此靠近多一点",
		icon: "mdi:creation-outline",
		tone: "mint",
		private: true,
	},
	{
		id: "cycles",
		title: "花信如期",
		description: "花信有时，关心有迹，记录每一次如期而至",
		icon: "mdi:flower-outline",
		tone: "blue",
		private: true,
	},
	{
		id: "anniversaries",
		title: "纪念日",
		description: "把重要日期放进时间轴，回看故事，也不错过下一次相逢",
		icon: "mdi:calendar-heart",
		tone: "rose",
	},
	{
		id: "messages",
		title: "留言信箱",
		description: "写下此刻想说、又有点害羞的话",
		icon: "mdi:email-outline",
		tone: "lilac",
	},
	{
		id: "shop",
		title: "心意商城",
		description: "把想为彼此做的事，变成可以兑换的小心愿",
		icon: "mdi:storefront-outline",
		tone: "gold",
	},
];

export const adminSections: StorySection[] = [
	{
		id: "manage-content",
		title: "内容管理",
		icon: "mdi:notebook-edit-outline",
	},
	...sections.filter(({ id }) => ["affinity", "cycles", "shop"].includes(id)),
	{ id: "integrations", title: "通知与集成", icon: "mdi:bell-outline" },
	{ id: "password", title: "修改密码", icon: "mdi:key-outline" },
];
