export type NovelSourceId =
	| "wikisource"
	| "weread"
	| "gutenberg"
	| "xinhua"
	| "aozora"
	| "fadedpage"
	| "qimao"
	| "mit"
	| "mia"
	| "googleBooks";
export interface NovelSource {
	site: NovelSourceId;
	url: string;
	access: "open" | "preview" | "partial" | "catalog";
	note?: string;
	noteEn?: string;
	language: "zh" | "en" | "ja" | "ru" | "fr";
}
export interface Novel {
	id: string;
	title: string;
	author: string;
	genre: string;
	categories: string[];
	description: string;
	titleEn: string;
	authorEn: string;
	descriptionEn: string;
	authorAliases?: string[];
	aliases?: string[];
	cover: string;
	sources: NovelSource[];
}
