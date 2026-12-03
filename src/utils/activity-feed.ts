import type { MomentItem, SocialImage } from "../types/personalPagesConfig";
import { bilibiliVideo } from "./social-media-utils";

export type ActivityPost = {
	id: string;
	data: {
		title: string;
		titleEn?: string;
		published: Date | string;
		draft?: boolean;
		password?: string;
	};
};

type ActivityBase = {
	id: string;
	date: string;
	href: string;
};

export type PostActivity = ActivityBase & {
	kind: "post";
	title: string;
	titleEn: string;
};

export type ActivityMomentVideo = {
	title: string;
	titleEn: string;
	poster?: SocialImage;
};

export type MomentActivity = ActivityBase & {
	kind: "moment";
	content: string;
	contentEn: string;
	video?: ActivityMomentVideo;
};

export type ChangelogActivity = ActivityBase & {
	kind: "changelog";
	html: string;
	htmlEn: string;
	hrefEn: string;
};

export type ActivityItem = PostActivity | MomentActivity | ChangelogActivity;

export type ActivityLinks = {
	post: (id: string) => string;
	moment: (id: string) => string;
};

/** Build a public timeline from metadata alone, without changing either source. */
export function buildActivityFeed(
	posts: readonly ActivityPost[],
	moments: readonly MomentItem[],
	links: ActivityLinks,
	changelog: readonly ChangelogActivity[] = [],
): ActivityItem[] {
	const activities: ActivityItem[] = [];
	const publicationTimes = new Map<string, number>();
	for (const post of posts) {
		if (post.data.draft || post.data.password) continue;
		const published = new Date(post.data.published);
		if (!Number.isFinite(published.getTime())) continue;
		publicationTimes.set(`post:${post.id}`, published.getTime());
		activities.push({
			id: `post:${post.id}`,
			kind: "post",
			// Posts have a publication day, rather than an invented publication time.
			date: published.toISOString().slice(0, 10),
			href: links.post(post.id),
			title: post.data.title,
			titleEn: post.data.titleEn ?? post.data.title,
		});
	}
	for (const moment of moments) {
		if (!Number.isFinite(new Date(moment.date).getTime())) continue;
		const media = moment.media;
		const video: ActivityMomentVideo | undefined =
			media?.type === "bilibili" && bilibiliVideo(media.url)
				? {
						title: media.title,
						titleEn: media.titleEn ?? media.title,
						...(media.poster ? { poster: { ...media.poster } } : {}),
					}
				: undefined;
		activities.push({
			id: `moment:${moment.id}`,
			kind: "moment",
			date: moment.date,
			href: links.moment(moment.id),
			content: moment.content,
			contentEn: moment.contentEn ?? moment.content,
			...(video ? { video } : {}),
		});
	}
	for (const entry of changelog) {
		if (Number.isFinite(new Date(entry.date).getTime()))
			activities.push({ ...entry });
	}
	return activities.sort((a, b) => {
		const timeOf = (item: ActivityItem) =>
			publicationTimes.get(item.id) ?? new Date(item.date).getTime();
		const chronology = timeOf(b) - timeOf(a);
		if (chronology !== 0) return chronology;
		// The Moments page keeps the order in the shared source for equal dates.
		if (a.kind === "moment" && b.kind === "moment") return 0;
		return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
	});
}

export function getActivityPreview(
	items: readonly ActivityItem[],
): ActivityItem[] {
	const latest = items[0];
	if (!latest) return [];
	// Use the dates shown on the timeline so a batch spanning midnight stays together.
	const previousDay = new Date(`${latest.date.slice(0, 10)}T00:00:00Z`);
	if (!Number.isFinite(previousDay.getTime())) return items.slice(0, 6);
	previousDay.setUTCDate(previousDay.getUTCDate() - 1);
	const cutoff = previousDay.toISOString().slice(0, 10);
	return items.filter(
		(item, index) => index < 6 || item.date.slice(0, 10) >= cutoff,
	);
}
