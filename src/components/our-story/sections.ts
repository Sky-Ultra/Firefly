interface StorySection {
	id: string;
	title: string;
	icon: string;
}

interface Feature extends StorySection {
	description: string;
	private?: boolean;
}

export const sections: Feature[] = [
	{
		id: "memories",
		title: "点点滴滴",
		description: "照片和日记",
		icon: "mdi:camera-outline",
	},
	{
		id: "affinity",
		title: "心有灵犀",
		description: "每天一起答一题",
		icon: "mdi:creation-outline",
		private: true,
	},
	{
		id: "cycles",
		title: "花信如期",
		description: "周期与身体日记",
		icon: "mdi:flower-outline",
		private: true,
	},
	{
		id: "anniversaries",
		title: "纪念日",
		description: "记住重要的日子",
		icon: "mdi:calendar-heart",
	},
	{
		id: "messages",
		title: "留言信箱",
		description: "给我们写几句话",
		icon: "mdi:email-outline",
	},
	{
		id: "shop",
		title: "心意商城",
		description: "两个人的心愿单",
		icon: "mdi:storefront-outline",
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
