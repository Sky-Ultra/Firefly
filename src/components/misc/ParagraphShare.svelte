<script lang="ts">
import { onMount } from "svelte";
import Icon from "@/components/common/Icon.svelte";
import {
	articleArchive,
	articleImageName,
	safeArticleTitle,
} from "@/utils/article-share-download";
import { ARTICLE_FONT_SIZES } from "@/utils/article-share-layout";
import type { Passage } from "@/utils/paragraph-selection";
import { getNextPosterCover } from "@/utils/poster-cover-utils";

export let passage: Passage;
export let title: string;
export let author: string;
export let pubDate: string;
export let url: string;
export let siteTitle: string;
export let cover: string | null;
export let covers: string[];
export let themeColor: string;
export let english: boolean;

const t = (zh: string, en: string) => (english ? en : zh);
const base = `${safeArticleTitle(title)}-passage`;
let picture = cover || getNextPosterCover(covers, null);
let localImage = "";
let withPicture = !!picture;
let withContext = true;
let fontSize = 20;
let fileInput: HTMLInputElement;
let preview: HTMLDivElement;
let job: AbortController;
let loading = true;
let error = "";
let copied = false;
let images: string[] = [];
let archive = "";

function clearImages() {
	for (const src of images) URL.revokeObjectURL(src);
	if (archive) URL.revokeObjectURL(archive);
	images = [];
	archive = "";
}

async function generate() {
	job?.abort();
	job = new AbortController();
	const { signal } = job;
	loading = true;
	error = "";
	try {
		const { renderPassage } = await import("@/utils/paragraph-share-renderer");
		const blobs = await renderPassage({
			passage: withContext
				? passage
				: { before: "", selected: passage.selected, after: "" },
			title,
			author,
			pubDate,
			url,
			siteTitle,
			fontSize,
			signal,
			cover: withPicture ? picture : null,
		});
		signal.throwIfAborted();
		const zip =
			blobs.length > 1
				? await articleArchive(
						base,
						blobs.map((blob) => ({ blob })),
						signal,
					)
				: null;
		signal.throwIfAborted();
		clearImages();
		images = blobs.map((blob) => URL.createObjectURL(blob));
		if (zip) archive = URL.createObjectURL(zip);
		preview.scrollTop = 0;
	} catch {
		if (signal.aborted) return;
		clearImages();
		error = t(
			"生成失败，请换张图片或关闭配图后重试。",
			"Couldn’t create the image. Try another cover or turn it off.",
		);
	} finally {
		if (!signal.aborted) loading = false;
	}
}

function changePicture(file?: File) {
	const next = file
		? URL.createObjectURL(file)
		: getNextPosterCover(covers, cover, picture);
	if (localImage) URL.revokeObjectURL(localImage);
	localImage = file ? next || "" : "";
	picture = next;
	withPicture = !!picture;
	void generate();
}

async function copyText() {
	try {
		await navigator.clipboard.writeText(passage.selected);
		copied = true;
	} catch {
		error = t(
			"复制失败，请检查剪贴板权限。",
			"Check clipboard access and try again.",
		);
	}
}

onMount(() => {
	void generate();
	return () => {
		job.abort();
		clearImages();
		if (localImage) URL.revokeObjectURL(localImage);
	};
});
</script>

<section class="passage-share" style:--accent={themeColor}>
	<p class="sr-only">{title} — {passage.selected}</p>
	<div class="preview" bind:this={preview} aria-busy={loading}>
		{#each images as src, i}
			<figure>
				<img {src} loading={i === 0 ? "eager" : "lazy"} alt={t("段落分享预览", "Passage preview") + " " + (i + 1)} />
				{#if images.length > 1 && !loading}
					<figcaption><a href={src} download={articleImageName(base, i, images.length)}>{t("保存本张", "Save page")} · {i + 1} / {images.length}</a></figcaption>
				{/if}
			</figure>
		{/each}
		{#if !images.length}
			<div class="empty">{loading ? t("正在排版…", "Preparing image…") : t("预览不可用", "Preview unavailable")}</div>
		{/if}
	</div>
	<div class="options">
		<label>
			<input type="checkbox" checked={withPicture} disabled={!picture}
				on:change={e => { withPicture = e.currentTarget.checked; void generate(); }} />
			{t("配图", "Cover")}
		</label>
		<label>
			<input type="checkbox" checked={withContext} disabled={!passage.before && !passage.after}
				on:change={e => { withContext = e.currentTarget.checked; void generate(); }} />
			{t("保留前后文", "Show context")}
		</label>
		<label>{t("字号", "Size")}
			<select value={fontSize} on:change={e => { fontSize = Number(e.currentTarget.value); void generate(); }}>
				{#each ARTICLE_FONT_SIZES as size}<option value={size}>{size}px</option>{/each}
			</select>
		</label>
	</div>
	<div class="covers">
		<button type="button" disabled={!covers.some(src => src !== picture)} on:click={() => changePicture()}>
			<Icon icon="material-symbols:shuffle-rounded" size="md" />{t("换一张", "Shuffle")}
		</button>
		<button type="button" on:click={() => fileInput.click()}>
			<Icon icon="material-symbols:image-outline" size="md" />{t("本地图片", "Choose photo")}
		</button>
		<input hidden bind:this={fileInput} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
			on:change={e => {
				const file = e.currentTarget.files?.[0];
				if (file) changePicture(file);
				e.currentTarget.value = "";
			}} />
	</div>
	{#if error}<p role="alert">{error}</p>{/if}
	<div class="actions">
		<button type="button" on:click={copyText}>
			{copied ? t("已复制", "Copied") : t("复制选文", "Copy text")}
		</button>
		{#if images.length && !loading}
			<a class="save" href={archive || images[0]} download={archive ? base + ".zip" : articleImageName(base, 0, 1)}>
				<Icon icon="material-symbols:download" size="md" />
				{archive ? t("下载全部 · ZIP", "Save all · ZIP") : t("保存图片", "Save image")}
			</a>
		{:else}
			<button class="save" type="button" disabled={loading} on:click={generate}>
				{loading ? t("正在生成…", "Preparing…") : t("重试", "Retry")}
			</button>
		{/if}
	</div>
</section>

<style>
.passage-share {
	--ink: #232b39;
	--soft: color-mix(in srgb, var(--accent) 10%, #f5f6f8);
	--label: color-mix(in srgb, var(--accent) 48%, #142033);
	color: var(--ink);
	padding: 12px 16px 16px;
	font-size: 14px;
}
:global(.dark) .passage-share {
	--ink: #f1f4fa;
	--soft: color-mix(in srgb, var(--accent) 12%, #293444);
	--label: color-mix(in srgb, var(--accent) 52%, white);
}
.preview {
	overflow-y: auto;
	overscroll-behavior: contain;
	max-height: max(180px, calc(88dvh - 242px));
	border-radius: 12px;
	border: 1px solid #8291ad38;
	background: #8291ad12;
}
figure { margin: 0; }
img { width: 100%; height: auto; display: block; }
.empty { display: grid; place-content: center; min-height: 200px; }
[aria-busy=true] img { opacity: .55; }
.covers, .actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.actions { grid-template-columns: 2fr 3fr; margin-top: 10px; }
.options, label, button, a {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	min-height: 44px;
}
.options { justify-content: space-between; flex-wrap: wrap; padding: 5px 0; font-size: 13px; }
input, label, button, select { cursor: pointer; }
input { width: 17px; height: 17px; accent-color: var(--accent); }
button, a, select {
	font-weight: 600;
	background: var(--soft);
	color: var(--label);
	border-radius: 11px;
}
select { padding: 6px; min-height: 34px; }
option { background: var(--card-bg); color: var(--ink); }
:global(.dark) option { color-scheme: dark; }
figcaption a { border-radius: 0; }
.save { background: color-mix(in srgb, var(--accent) 62%, #112239); color: white; }
button:disabled { opacity: .58; cursor: default; }
:is(button, select, a, input):focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
[role=alert] { font-size: 13px; margin-top: 6px; }
@media (hover:hover) and (pointer:fine) {
	button:enabled:hover, a:hover { box-shadow: inset 0 0 0 1.5px var(--accent); }
}
@media (prefers-reduced-motion:no-preference) {
	button, a { transition: transform 140ms ease, box-shadow 140ms ease; }
	button:enabled:active, a:active { transform: scale(.97); }
}
@media (max-width: 420px) {
	.passage-share { padding: 10px; font-size: 13px; }
	.options { gap: 3px; font-size: 12px; }
	label { gap: 4px; }
}
</style>
