<script lang="ts">
import { onMount } from "svelte";
import JellyHover from "@/components/common/JellyHover.svelte";
import {
	articleArchive,
	articleFileBase,
	articleImageName,
} from "@/utils/article-share-download";
import {
	ARTICLE_FONT_SIZES,
	ARTICLE_RESOLUTIONS,
	ARTICLE_WIDTHS,
	type ArticleResolution,
	articlePixels,
	DEFAULT_ARTICLE_SHARE,
	PHONE_ARTICLE_SHARE,
	PHONE_FONT_SIZES,
} from "@/utils/article-share-layout";
import { renderArticleShare } from "@/utils/article-share-renderer";
import { getNextPosterCover } from "@/utils/poster-cover-utils";

export let title: string;
export let description: string;
export let author: string;
export let pubDate: string;
export let url: string;
export let siteTitle: string;
export let cover: string | null;
export let covers: string[];
export let themeColor: string;
export let english = false;
export let onBack: () => void;

let phone = false;
let width: number = DEFAULT_ARTICLE_SHARE.width;
let longFont: number = DEFAULT_ARTICLE_SHARE.fontSize;
let phoneFont: number = PHONE_ARTICLE_SHARE.fontSize;
let resolution: ArticleResolution = "high";
let showLink = true;
let showAuthorDate = true;
let images: { url: string; bytes: number; width: number; height: number }[] =
	[];
let archiveUrl = "";
let generating = false;
let dirty = false;
let progress = "";
let error = "";
let controller: AbortController | undefined;
let currentCover = cover;
let preview: HTMLDivElement;
const t = (zh: string, en: string) => (english ? en : zh);
const quality = {
	low: t("低档", "Low"),
	high: t("高档", "High"),
	ultra: t("极限", "Ultra"),
};
$: base = articleFileBase(title, phone);
$: pixels = articlePixels(phone, width, resolution);

function releaseImages() {
	for (const image of images) URL.revokeObjectURL(image.url);
	if (archiveUrl) URL.revokeObjectURL(archiveUrl);
	images = [];
	archiveUrl = "";
}

onMount(() => {
	void generate();
	return () => {
		controller?.abort();
		controller = undefined;
		releaseImages();
	};
});

function changed() {
	controller?.abort();
	controller = undefined;
	generating = false;
	dirty = true;
	error = "";
	releaseImages();
}

async function generate(randomize = false) {
	controller?.abort();
	releaseImages();
	const job = new AbortController();
	controller = job;
	generating = true;
	progress = "";
	error = "";
	const selected = randomize
		? getNextPosterCover(covers, currentCover, currentCover)
		: currentCover;
	// A long series of ultra-resolution pages can legitimately take minutes.
	// Time out a stalled step, not a job still making progress.
	let timeout: number | undefined;
	const report = (message: string) => {
		if (controller !== job) return;
		progress = message;
		clearTimeout(timeout);
		timeout = window.setTimeout(() => {
			job.abort(
				new Error(
					t(
						"生成超时，请重试或降低导出分辨率。",
						"Generation timed out. Retry or lower the resolution.",
					),
				),
			);
		}, 120000);
	};
	try {
		const pages = await renderArticleShare({
			title,
			description,
			author,
			date: pubDate,
			url,
			siteTitle,
			cover: selected,
			width,
			fontSize: phone ? phoneFont : longFont,
			phone,
			resolution,
			showLink,
			showAuthorDate,
			color: themeColor,
			english,
			signal: job.signal,
			progress: report,
		});
		job.signal.throwIfAborted();
		if (pages.length > 1) {
			report(t("正在打包全部 PNG…", "Packing all PNGs…"));
			try {
				const zip = await articleArchive(base, pages, job.signal);
				job.signal.throwIfAborted();
				archiveUrl = URL.createObjectURL(zip);
			} catch {
				job.signal.throwIfAborted();
				error = t(
					"打包失败，仍可逐张保存，或重新生成。",
					"Couldn’t create the ZIP. Save individual images or try again.",
				);
			}
		}
		images = pages.map(({ blob, width, height }) => ({
			url: URL.createObjectURL(blob),
			bytes: blob.size,
			width,
			height,
		}));
		preview.scrollTop = 0;
		currentCover = selected;
		dirty = false;
	} catch (reason) {
		if (controller === job) {
			error =
				reason instanceof Error
					? reason.message
					: t("生成失败，请重试。", "Generation failed. Please retry.");
			if (job.signal.aborted && job.signal.reason instanceof Error)
				error = job.signal.reason.message;
		}
	} finally {
		clearTimeout(timeout);
		if (controller === job) generating = false;
	}
}

function reset() {
	if (phone) phoneFont = PHONE_ARTICLE_SHARE.fontSize;
	else {
		width = DEFAULT_ARTICLE_SHARE.width;
		longFont = DEFAULT_ARTICLE_SHARE.fontSize;
	}
	resolution = "high";
	showLink = true;
	showAuthorDate = true;
	void generate();
}
</script>

<div class="full-share" style={`--share-color: ${themeColor}`}>
	<div class="full-share-heading">
		<h2>{t("全文长图", "Full article image")}</h2>
		<JellyHover profile="control"><button data-jelly-surface class="share-secondary" on:click={onBack}>{t("返回常规海报", "Back to poster")}</button></JellyHover>
	</div>

	<fieldset class="full-share-format">
		<legend class="sr-only">{t("图片比例", "Image format")}</legend>
		<label class:chosen={!phone}>
			<input type="radio" name="article-format" value={false} bind:group={phone} on:change={changed} />
			{t("自由长图", "Long image")}
		</label>
		<label class:chosen={phone}>
			<input type="radio" name="article-format" value={true} bind:group={phone} on:change={changed} />
			{t("手机竖屏", "Phone")} <span>9∶19.5</span>
		</label>
	</fieldset>
	<div class="full-share-settings" class:phone>
		{#if !phone}
			<label>{t("排版宽度", "Layout width")}
				<select bind:value={width} on:change={changed}>
					{#each ARTICLE_WIDTHS as value}
						<option value={value}>{value === 480 ? t("窄版", "Narrow") : value === 600 ? t("推荐", "Default") : t("宽版", "Wide")} · {value}px</option>
					{/each}
				</select>
			</label>
		{/if}
		<label>{t("正文字号", "Text size")}
			{#if phone}
				<select bind:value={phoneFont} on:change={changed}>
					{#each PHONE_FONT_SIZES as value}
						<option value={value}>{value}px{value === PHONE_ARTICLE_SHARE.fontSize ? t("（手机推荐）", " (default)") : ""}</option>
					{/each}
				</select>
			{:else}
				<select bind:value={longFont} on:change={changed}>
					{#each ARTICLE_FONT_SIZES as value}
						<option value={value}>{value}px{value === DEFAULT_ARTICLE_SHARE.fontSize ? t("（推荐）", " (default)") : ""}</option>
					{/each}
				</select>
			{/if}
		</label>
		<label class="resolution">{t("导出分辨率", "Resolution")}
			<select bind:value={resolution} on:change={changed}>
				{#each ARTICLE_RESOLUTIONS as value}
					{@const size = articlePixels(phone, width, value)}
					<option value={value}>{quality[value]} · {size.scale}×{phone ? "" : t(`（宽 ${size.width}px）`, ` (${size.width}px wide)`)}</option>
				{/each}
			</select>
		</label>
	</div>
	<p class="full-share-hint">
		{#if phone}{t(`每张 ${pixels.width} × ${pixels.height} px，按正文自动分页。`, `${pixels.width} × ${pixels.height} px per page. Text flows across pages.`)}
		{:else}{t(`宽 ${pixels.width}px，高度随正文延伸。超长时自动分图。`, `${pixels.width}px wide. Longer posts split into multiple images.`)}{/if}
		{#if resolution === "ultra"}{t("极限档文件更大，生成较慢。", "Ultra takes longer and creates larger files.")}{/if}
	</p>
	<fieldset class="full-share-elements">
		<legend class="sr-only">{t("显示元素", "Visible elements")}</legend>
		<label><input type="checkbox" bind:checked={showLink} on:change={changed} />{t("显示底部网页链接", "Website link")}</label>
		<label><input type="checkbox" bind:checked={showAuthorDate} on:change={changed} />{t("显示作者与时间", "Author and date")}</label>
		<button class="share-reset" on:click={reset} disabled={generating}>{t("恢复推荐", "Reset")}</button>
	</fieldset>

	<div class="full-share-preview" class:phone bind:this={preview} aria-busy={generating}>
		{#each images as image, index}
			<figure>
				<img src={image.url} width={image.width} height={image.height} loading={index === 0 ? "eager" : "lazy"} alt={t(`文章长图预览 ${index + 1}`, `Article image preview ${index + 1}`)} />
				<figcaption>
					<span>{images.length > 1 ? `${index + 1} / ${images.length} · ` : ""}{image.width} × {image.height} · {(image.bytes / 1024 / 1024).toFixed(1)} MB</span>
					{#if images.length > 1}
						<a class="share-secondary" href={image.url} download={articleImageName(base, index, images.length)}>{t(`保存第 ${index + 1} 张`, `Save image ${index + 1}`)}</a>
					{/if}
				</figcaption>
			</figure>
		{/each}
		{#if !images.length}
			<div class="full-share-empty" aria-hidden="true">
				{#if generating}<span class="share-spinner"></span>{progress || t("正在准备…", "Preparing…")}
				{:else}{t("应用设置后将在这里显示预览", "Apply your settings to preview the images")}{/if}
			</div>
		{/if}
	</div>
	<div class="full-share-footer">
		<div class="full-share-status" role="status" aria-live="polite">
			{#if generating}<span class="sr-only">{progress}</span>
			{:else if error}<span role="alert">{error}</span>
			{:else if dirty}{t("设置仅用于导出，不会修改原文。", "Export settings won’t change the original article.")}
			{:else if images.length > 1}{t(`共 ${images.length} 张 PNG，按页码打包。也可逐张保存。`, `${images.length} numbered PNGs. Save one or download the ZIP.`)}
			{:else if images.length}{t("已生成完整 PNG 长图。", "Your full PNG is ready.")}{/if}
		</div>
		<div class="full-share-actions">
			<JellyHover profile="control"><button data-jelly-surface class="share-secondary" disabled={generating} on:click={() => generate(true)}>{t("随机换图并生成", "New random cover")}</button></JellyHover>
			{#if generating}
				<JellyHover profile="control"><button data-jelly-surface class="share-secondary" on:click={changed}>{t("取消生成", "Cancel")}</button></JellyHover>
			{:else if dirty || error || !images.length}
				<JellyHover profile="control"><button data-jelly-surface class="share-primary" on:click={() => generate()}>{t("应用并生成", "Apply and generate")}</button></JellyHover>
			{:else if archiveUrl}
				<JellyHover profile="control"><a data-jelly-surface class="share-primary" href={archiveUrl} download={`${base}.zip`}>{t("下载全部", "Download all")} · ZIP</a></JellyHover>
			{:else}
				<JellyHover profile="control"><a data-jelly-surface class="share-primary" href={images[0].url} download={articleImageName(base, 0, 1)}>{t("保存全文长图", "Save full image")}</a></JellyHover>
			{/if}
		</div>
	</div>
</div>

<style>
.full-share {
	--tint: color-mix(in srgb, var(--share-color) 9%, white);
	--accent: color-mix(in srgb, var(--share-color) 66%, #182230);
	display: flex;
	flex-direction: column;
	flex: none;
	max-height: calc(90dvh - 46px);
	padding: 8px 20px 16px;
	color: #344054;
	color-scheme: light;
	background: #fff;
}
.full-share-heading, figcaption, .full-share-elements {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}
h2 { margin: 0; font-size: 20px; font-weight: 700; color: #182230; }
.full-share-heading button { padding: 7px 10px; }
.full-share-format { display: grid; grid-template-columns: 1fr 1fr; padding: 4px; background: #f1f3f6; border-radius: 12px; gap: 4px; margin-top: 12px; }
label { font-size: 12px; line-height: 1.4; cursor: pointer; }
.full-share-format label { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 9px 2px; font-size: 13px; font-weight: 600; border: 1px solid transparent; border-radius: 9px; }
.full-share-format .chosen { background: white; color: var(--accent); border-color: color-mix(in srgb, var(--share-color) 35%, white); box-shadow: 0 1px 4px #1018280c; }
.full-share-format span { font-size: 11px; font-weight: 500; }
input { flex: none; width: 16px; height: 16px; accent-color: var(--share-color); cursor: pointer; }
.full-share-settings { display: grid; grid-template-columns: 1fr 1fr 1.4fr; gap: 10px; padding: 12px 0 6px; }
.full-share-settings.phone { grid-template-columns: 1.2fr 1fr; }
.full-share-settings label { display: grid; min-width: 0; gap: 5px; font-weight: 600; }
select { width: 100%; min-width: 0; background: #f8fafc; border: 1px solid #e4e7ec; border-radius: 9px; padding: 9px 7px; color: #344054; font-size: 13px; cursor: pointer; }
.full-share-elements { flex-wrap: wrap; justify-content: flex-start; gap: 0 16px; padding: 6px 0 10px; }
.full-share-elements label { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; }
.full-share-hint, .full-share-status, .full-share-empty { margin: 0; font-size: 12px; line-height: 1.55; color: #5b6676; }
button, a { display: inline-flex; justify-content: center; align-items: center; text-align: center; border-radius: 10px; font-size: 13px; padding: 10px 12px; line-height: 1.5; font-weight: 600; cursor: pointer; text-decoration: none; }
button:disabled { opacity: .5; cursor: not-allowed; }
:where(input, button, a, select):focus-visible { outline: 2px solid var(--share-color); outline-offset: 3px; }
.share-reset { margin-left: auto; padding: 6px 0; font-size: 12px; color: var(--accent); }
.share-secondary { background: var(--tint); color: var(--accent); border: 1px solid color-mix(in srgb, var(--share-color) 20%, white); }
.share-primary { background: var(--accent); color: #fff; border: 1px solid transparent; }
.full-share-preview { background: #f1f3f6; border: 1px solid #e4e7ec; border-radius: 12px; padding: 14px; height: min(46dvh, 540px); overflow: auto; overscroll-behavior: contain; min-height: 108px; }
.full-share-empty { height: 100%; display: flex; justify-content: center; align-items: center; gap: 8px; text-align: center; }
figure { margin: 0 auto 16px; max-width: 600px; }
.phone figure { max-width: 360px; }
figure:last-child { margin-bottom: 0; }
figure img { display: block; width: 100%; height: auto; box-shadow: 0 3px 12px #10182812; }
figcaption { flex-wrap: wrap; color: #5b6676; font-size: 11px; margin-top: 8px; font-variant-numeric: tabular-nums; }
figcaption a { padding: 7px 9px; font-size: 12px; background: #fff; }
.full-share-footer { position: sticky; bottom: 0; background: white; }
.full-share-status { padding: 8px 0; min-height: 35px; }
.full-share-status [role="alert"] { color: #b42318; }
.full-share-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.full-share-actions :is(button, a) { width: 100%; height: 100%; min-height: 44px; }
.share-spinner { width: 16px; height: 16px; flex: none; border: 2px solid #d0d5dd; border-top-color: var(--share-color); border-radius: 50%; animation: share-spin .8s linear infinite; }
@keyframes share-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .share-spinner { animation: none; } }
@media (max-width: 540px) {
	.full-share { padding: 4px 12px 12px; }
	h2 { font-size: 17px; }
	.full-share-format { margin-top: 8px; }
	.full-share-format label { gap: 4px; font-size: 12px; }
	.full-share-heading button { font-size: 12px; }
	.full-share-preview { padding: 8px; }
	.full-share-settings { gap: 8px; grid-template-columns: 1fr 1fr; }
	.full-share-settings:not(.phone) .resolution { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; }
	.resolution select { flex: 1; }
	.full-share-elements { gap: 0 10px; }
	.full-share-actions :is(button, a) { padding: 9px 4px; font-size: 12px; }
}
@media (max-height: 650px) {
	.full-share { padding-block: 2px 8px; }
	.full-share-format { margin-top: 4px; }
	.full-share-settings { padding: 6px 0 4px; }
	.full-share-elements { padding: 0; }
	.full-share-preview { min-height: 92px; }
	.full-share-status { padding: 5px 0; min-height: 28px; }
}
@media (max-height: 530px) {
	.full-share { max-height: none; }
	.full-share-preview { height: 180px; }
	.full-share-footer { padding-bottom: 8px; }
}
</style>
