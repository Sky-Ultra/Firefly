<script lang="ts">
import QRCode from "qrcode";
import { onMount, tick } from "svelte";
import Icon from "@/components/common/Icon.svelte";
import JellyHover from "@/components/common/JellyHover.svelte";
import { registerJellyHover } from "@/utils/jelly-hover";
import { mountParagraphShare, type Passage } from "@/utils/paragraph-selection";
import FullArticleShare from "./FullArticleShare.svelte";
import ParagraphShare from "./ParagraphShare.svelte";
import "@/styles/jelly-hover.css";
import { LANGUAGE_CHANGE_EVENT } from "@/i18n/runtime-language";
import { getNextPosterCover } from "@/utils/poster-cover-utils";
import I18nKey from "../../i18n/i18nKey";
import { i18n } from "../../i18n/translation";

export let title: string;
export let titleEn = title;
export let author: string;
export let description = "";
export let descriptionEn = description;
export let pubDate: string;
export let coverImage: string | null = null;
export let coverImages: string[] = [];
export let regenerateCoverImages: string[] = [];
export let url: string;
export let siteTitle: string;
export let avatar: string | null = null;

let showModal = false;
let passage: Passage | null = null;
let shareMode: "poster" | "article" = "poster";
let isEnglish = false;
$: passageLabel = isEnglish ? "Share passage" : "段落分享";
let previousFocus: HTMLElement | null = null;
let dialog: HTMLDivElement;
let posterImage: string | null = null;
let generating = false;
let posterError = false;
let currentCoverImage: string | null = null;
let themeColor = "#558e88"; // Default blue
let activeTitle = title;
let activeDescription = description;

onMount(() => {
	registerJellyHover();
	const syncLanguage = () => {
		if (passage) closeModal();
		isEnglish = window.fireflyLanguage?.get() === "en";
		activeTitle = isEnglish ? titleEn : title;
		activeDescription = isEnglish ? descriptionEn : description;
		posterImage = null;
		posterError = false;
	};

	// Get theme color from CSS variable
	const temp = document.createElement("div");
	temp.style.color = "var(--primary)";
	temp.style.display = "none";
	document.body.appendChild(temp);
	const computedColor = getComputedStyle(temp).color;
	document.body.removeChild(temp);

	if (computedColor) {
		themeColor = computedColor;
	}

	syncLanguage();
	document.addEventListener(LANGUAGE_CHANGE_EVENT, syncLanguage);
	const keyboard = (event: KeyboardEvent) => {
		if (!showModal) return;
		if (event.key === "Escape") {
			event.preventDefault();
			closeModal();
		}
		if (event.key !== "Tab") return;
		const elements = Array.from(
			dialog?.querySelectorAll<HTMLElement>(
				'button:not(:disabled), input:not(:disabled), select, a[href], [tabindex="0"]',
			) ?? [],
		).filter((node) => node.getClientRects().length);
		const first = elements[0];
		const last = elements.at(-1);
		if (
			event.shiftKey &&
			(document.activeElement === first ||
				!dialog?.contains(document.activeElement))
		) {
			event.preventDefault();
			last?.focus();
		} else if (
			!event.shiftKey &&
			(document.activeElement === last ||
				!dialog?.contains(document.activeElement))
		) {
			event.preventDefault();
			first?.focus();
		}
	};
	document.addEventListener("keydown", keyboard);
	return () => {
		document.removeEventListener(LANGUAGE_CHANGE_EVENT, syncLanguage);
		document.removeEventListener("keydown", keyboard);
	};
});

function loadImage(src: string): Promise<HTMLImageElement | null> {
	return new Promise((resolve) => {
		const img = new Image();
		img.crossOrigin = "anonymous";
		img.onload = () => resolve(img);
		img.onerror = () => {
			if (!src.includes("images.weserv.nl")) {
				const proxyUrl = `https://images.weserv.nl/?url=${encodeURIComponent(src)}&output=png`;
				const proxyImg = new Image();
				proxyImg.crossOrigin = "anonymous";
				proxyImg.onload = () => resolve(proxyImg);
				proxyImg.onerror = () => {
					resolve(null);
				};
				proxyImg.src = proxyUrl;
			} else {
				resolve(null);
			}
		};
		img.src = src;
	});
}

function getLines(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
): string[] {
	const lines: string[] = [];

	for (const paragraph of text.split(/\r?\n/)) {
		if (!paragraph) {
			lines.push("");
			continue;
		}

		let currentLine = "";
		for (const char of paragraph) {
			const width = ctx.measureText(currentLine + char).width;
			if (currentLine && width >= maxWidth) {
				lines.push(currentLine);
				currentLine = char;
			} else {
				currentLine += char;
			}
		}
		if (currentLine) {
			lines.push(currentLine);
		}
	}
	return lines;
}

function selectPosterCoverImage(regenerate = false): string | null {
	const images =
		regenerate && regenerateCoverImages.length > 0
			? regenerateCoverImages
			: coverImages;
	return getNextPosterCover(images, coverImage, currentCoverImage);
}

function drawRoundedRect(
	ctx: CanvasRenderingContext2D,
	x: number,
	y: number,
	width: number,
	height: number,
	radius: number,
) {
	ctx.beginPath();
	ctx.moveTo(x + radius, y);
	ctx.lineTo(x + width - radius, y);
	ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
	ctx.lineTo(x + width, y + height - radius);
	ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
	ctx.lineTo(x + radius, y + height);
	ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
	ctx.lineTo(x, y + radius);
	ctx.quadraticCurveTo(x, y, x + radius, y);
	ctx.closePath();
}

async function generatePoster(regenerate = false) {
	if (!showModal) {
		previousFocus = document.activeElement as HTMLElement | null;
		shareMode = "poster";
		void tick().then(() =>
			dialog?.querySelector<HTMLButtonElement>("button")?.focus(),
		);
	}
	showModal = true;
	if (generating) return;
	if (posterImage && !regenerate) return;

	generating = true;
	posterError = false;
	try {
		const scale = 3;
		const width = 425 * scale;
		const padding = 24 * scale;
		const selectedCoverImage = selectPosterCoverImage(regenerate);

		// 1. Prepare resources
		const qrCodeUrl = await QRCode.toDataURL(url, {
			margin: 1,
			width: 100 * scale,
			color: { dark: "#000000", light: "#ffffff" },
		});
		const [qrImg, coverImg, avatarImg] = await Promise.all([
			loadImage(qrCodeUrl),
			selectedCoverImage
				? loadImage(selectedCoverImage)
				: Promise.resolve(null),
			avatar ? loadImage(avatar) : Promise.resolve(null),
		]);
		if (selectedCoverImage && !coverImg)
			throw new Error("Poster cover failed to load");
		if (!qrImg) throw new Error("Poster QR code failed to load");

		// 2. Setup Canvas for measuring
		const canvas = document.createElement("canvas");
		const ctx = canvas.getContext("2d");
		if (!ctx) throw new Error("Canvas context not available");

		canvas.width = width;
		// Initial height estimation, will be adjusted
		canvas.height = 1000 * scale;

		// 3. Layout Calculation
		const contentWidth = width - padding * 2;
		let currentY = 0;

		// Cover
		const coverHeight = (selectedCoverImage ? 200 : 120) * scale;
		currentY += coverHeight;
		currentY += padding; // Gap after cover

		// Meta (Date on Cover) - No extra height needed

		// Title
		ctx.font = `700 ${24 * scale}px 'Roboto', sans-serif`;
		const titleLines = getLines(ctx, activeTitle, contentWidth);
		const titleLineHeight = 30 * scale;
		const titleHeight = titleLines.length * titleLineHeight;
		currentY += titleHeight;
		currentY += 16 * scale; // Gap

		// Description
		let descHeight = 0;
		if (activeDescription) {
			ctx.font = `${14 * scale}px 'Roboto', sans-serif`;
			const descLines = getLines(
				ctx,
				activeDescription,
				contentWidth - 16 * scale,
			); // minus border width and gap
			// Limit to 6 lines
			const maxDescLines = 6;
			const displayDescLines = descLines.slice(0, maxDescLines);
			const descLineHeight = 25 * scale; // 1.8 line-height approx
			descHeight = displayDescLines.length * descLineHeight;
			currentY += descHeight;
			// currentY += 24 * scale; // Gap to footer (Removed to reduce whitespace)
		} else {
			currentY += 8 * scale; // Smaller gap if no desc
		}

		// Footer (Author + QR)
		// Footer top border + padding
		currentY += 24 * scale;
		const footerHeight = 64 * scale; // Avatar/QR height
		currentY += footerHeight;
		currentY += padding; // Bottom padding

		// 4. Resize Canvas to fit content
		canvas.height = currentY;

		// 5. Draw Content
		// Fill Background
		ctx.fillStyle = "#ffffff";
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		// Draw Decorative Circles
		ctx.save();
		ctx.globalAlpha = 0.1;
		ctx.fillStyle = themeColor;

		// Top Right Circle
		// CSS: top: -50px, right: -50px, width: 150px, height: 150px
		// Radius = 75px
		// Center X = width + 50 - 75 = width - 25
		// Center Y = -50 + 75 = 25
		ctx.beginPath();
		ctx.arc(width - 25 * scale, 25 * scale, 75 * scale, 0, Math.PI * 2);
		ctx.fill();

		// Bottom Left Circle
		// Adjusted to cover the avatar
		ctx.beginPath();
		ctx.arc(10 * scale, canvas.height - 10 * scale, 50 * scale, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();

		// Parse Date
		let dateObj: { day: string; month: string; year: string } | null = null;
		try {
			const d = new Date(pubDate);
			if (!Number.isNaN(d.getTime())) {
				dateObj = {
					day: d.getDate().toString().padStart(2, "0"),
					month: (d.getMonth() + 1).toString().padStart(2, "0"),
					year: d.getFullYear().toString(),
				};
			}
		} catch (e) {}

		// Draw Cover
		if (coverImg) {
			// Object-fit: cover implementation
			const imgRatio = coverImg.width / coverImg.height;
			const targetRatio = width / coverHeight;
			let sx: number;
			let sy: number;
			let sWidth: number;
			let sHeight: number;

			if (imgRatio > targetRatio) {
				sHeight = coverImg.height;
				sWidth = sHeight * targetRatio;
				sx = (coverImg.width - sWidth) / 2;
				sy = 0;
			} else {
				sWidth = coverImg.width;
				sHeight = sWidth / targetRatio;
				sx = 0;
				sy = (coverImg.height - sHeight) / 2;
			}
			ctx.drawImage(
				coverImg,
				sx,
				sy,
				sWidth,
				sHeight,
				0,
				0,
				width,
				coverHeight,
			);
		} else {
			ctx.save();
			ctx.fillStyle = themeColor;
			ctx.globalAlpha = 0.2;
			ctx.fillRect(0, 0, width, coverHeight);
			ctx.restore();
		}

		// Draw Date Overlay
		if (dateObj) {
			const dateBoxW = 60 * scale;
			const dateBoxH = 60 * scale;
			const dateBoxX = padding;
			const dateBoxY = coverHeight - dateBoxH;

			// Background (Semi-transparent black)
			ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
			drawRoundedRect(ctx, dateBoxX, dateBoxY, dateBoxW, dateBoxH, 4 * scale);
			ctx.fill();

			// Day
			ctx.fillStyle = "#ffffff";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.font = `700 ${30 * scale}px 'Roboto', sans-serif`;
			ctx.fillText(dateObj.day, dateBoxX + dateBoxW / 2, dateBoxY + 24 * scale);

			// Line
			ctx.beginPath();
			ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
			ctx.lineWidth = 1 * scale;
			ctx.moveTo(dateBoxX + 10 * scale, dateBoxY + 42 * scale);
			ctx.lineTo(dateBoxX + dateBoxW - 10 * scale, dateBoxY + 42 * scale);
			ctx.stroke();

			// Year Month
			ctx.font = `${10 * scale}px 'Roboto', sans-serif`;
			ctx.fillText(
				`${dateObj.year} ${dateObj.month}`,
				dateBoxX + dateBoxW / 2,
				dateBoxY + 51 * scale,
			);
		}

		// Reset Y for drawing
		let drawY = coverHeight + padding;

		// Draw Title
		ctx.textBaseline = "top";
		ctx.textAlign = "left";
		ctx.font = `700 ${24 * scale}px 'Roboto', sans-serif`;
		ctx.fillStyle = "#111827";
		titleLines.forEach((line) => {
			ctx.fillText(line, padding, drawY);
			drawY += titleLineHeight;
		});
		drawY += 16 * scale - (titleLineHeight - 24 * scale); // Adjust for line-height diff

		// Draw Description
		if (activeDescription) {
			// Draw vertical line
			ctx.fillStyle = "#e5e7eb";
			const descLineH = descHeight; // Approximate
			// Extend the line slightly above and below the text
			drawRoundedRect(
				ctx,
				padding,
				drawY - 8 * scale,
				4 * scale,
				descLineH + 8 * scale,
				2 * scale,
			);
			ctx.fill();

			ctx.font = `${14 * scale}px 'Roboto', sans-serif`;
			ctx.fillStyle = "#4b5563";
			const descLines = getLines(
				ctx,
				activeDescription,
				contentWidth - 16 * scale,
			);
			const maxDescLines = 6;

			descLines.slice(0, maxDescLines).forEach((line) => {
				ctx.fillText(line, padding + 16 * scale, drawY);
				drawY += 25 * scale; // line height
			});
			// drawY += 24 * scale; // Removed to reduce whitespace
		} else {
			drawY += 8 * scale;
		}

		// Draw Footer Divider
		drawY += 24 * scale; // Spacing before line
		ctx.beginPath();
		ctx.strokeStyle = "#f3f4f6";
		ctx.lineWidth = 1 * scale;
		ctx.moveTo(padding, drawY);
		ctx.lineTo(width - padding, drawY);
		ctx.stroke();
		drawY += 24 * scale; // Spacing after line

		// Draw Footer Content
		const footerY = drawY;

		// Left: Author
		if (avatarImg) {
			ctx.save();
			const avatarSize = 64 * scale;
			const avatarX = padding;

			// Circle clip
			ctx.beginPath();
			ctx.arc(
				avatarX + avatarSize / 2,
				footerY + avatarSize / 2,
				avatarSize / 2,
				0,
				Math.PI * 2,
			);
			ctx.closePath();
			ctx.clip();

			ctx.drawImage(avatarImg, avatarX, footerY, avatarSize, avatarSize);
			ctx.restore();

			// Border for avatar
			ctx.beginPath();
			ctx.arc(
				avatarX + (64 * scale) / 2,
				footerY + (64 * scale) / 2,
				(64 * scale) / 2,
				0,
				Math.PI * 2,
			);
			ctx.strokeStyle = "#ffffff";
			ctx.lineWidth = 2 * scale;
			ctx.stroke();
		}

		const authorTextX = padding + (avatar ? 64 * scale + 16 * scale : 0);
		const textCenterY = footerY + 32 * scale;

		ctx.fillStyle = "#9ca3af";
		ctx.font = `${12 * scale}px 'Roboto', sans-serif`;
		ctx.fillText(i18n(I18nKey.author), authorTextX, textCenterY - 20 * scale);

		ctx.fillStyle = "#1f2937";
		ctx.font = `700 ${20 * scale}px 'Roboto', sans-serif`;
		ctx.fillText(author, authorTextX, textCenterY + 4 * scale);

		// Right: QR Code
		const qrSize = 64 * scale;
		const qrX = width - padding - qrSize;

		// QR Background/Shadow effect (simplified as border)
		ctx.fillStyle = "#ffffff";
		// Shadow simulation
		ctx.shadowColor = "rgba(0, 0, 0, 0.05)";
		ctx.shadowBlur = 4 * scale;
		ctx.shadowOffsetY = 2 * scale;
		drawRoundedRect(ctx, qrX, footerY, qrSize, qrSize, 4 * scale);
		ctx.fill();
		ctx.shadowColor = "transparent"; // Reset shadow

		// Draw QR
		const qrInnerSize = 56 * scale;
		const qrPadding = (qrSize - qrInnerSize) / 2;
		if (qrImg) {
			ctx.drawImage(
				qrImg,
				qrX + qrPadding,
				footerY + qrPadding,
				qrInnerSize,
				qrInnerSize,
			);
		}

		// Site Info (Left of QR)
		const siteInfoX = qrX - 16 * scale;
		ctx.textAlign = "right";

		ctx.fillStyle = "#9ca3af";
		ctx.font = `${12 * scale}px 'Roboto', sans-serif`;
		ctx.fillText(i18n(I18nKey.scanToRead), siteInfoX, textCenterY - 20 * scale);

		ctx.fillStyle = "#1f2937";
		ctx.font = `700 ${20 * scale}px 'Roboto', sans-serif`;
		ctx.fillText(siteTitle, siteInfoX, textCenterY + 4 * scale);

		// Finalize
		posterImage = canvas.toDataURL("image/png");
		currentCoverImage = selectedCoverImage;
	} catch (error) {
		console.error("Failed to generate poster:", error);
		posterError = true;
	} finally {
		generating = false;
	}
}

function downloadPoster() {
	if (posterImage && !generating) {
		const a = document.createElement("a");
		a.href = posterImage;
		a.download = `poster-${activeTitle.replace(/\s+/g, "-")}.png`;
		a.click();
	}
}

function closeModal() {
	showModal = false;
	const restoreToText =
		passage && previousFocus && !previousFocus.hasAttribute("tabindex");
	if (restoreToText) previousFocus?.setAttribute("tabindex", "-1");
	previousFocus?.focus({ preventScroll: true });
	if (restoreToText) previousFocus?.removeAttribute("tabindex");
	previousFocus = null;
	passage = null;
}

function floatPassage(button: HTMLButtonElement) {
	const post = button.closest<HTMLElement>("#post-container");
	if (!post) return;
	// Keep the button outside the animated article's stacking context.
	document.body.append(button);
	const stop = mountParagraphShare(
		post,
		button,
		(selection, body) => {
			previousFocus = body;
			passage = selection;
			showModal = true;
			void tick().then(() =>
				dialog?.querySelector("button")?.focus({ preventScroll: true }),
			);
		},
		() => showModal,
	);
	return {
		destroy() {
			stop();
			button.remove();
		},
	};
}

async function switchShareMode(mode: "poster" | "article") {
	shareMode = mode;
	await tick();
	dialog
		?.querySelector<HTMLButtonElement>(
			mode === "article" ? ".full-share button" : ".poster-switch",
		)
		?.focus();
}

let copied = false;
function copyLink() {
	navigator.clipboard.writeText(url);
	copied = true;
	setTimeout(() => {
		copied = false;
	}, 2000);
}

function portal(node: HTMLElement) {
	const previousOverflow = document.body.style.overflow;
	document.body.style.overflow = "hidden";
	document.body.appendChild(node);
	return {
		destroy() {
			document.body.style.overflow = previousOverflow;
			if (node.parentNode) {
				node.parentNode.removeChild(node);
			}
		},
	};
}
</script>

<!-- Trigger Button -->
<JellyHover profile="control">
<button 
  data-jelly-surface
  class="btn-regular rounded-lg h-12 px-6 gap-2 whitespace-nowrap"
  on:click={() => generatePoster()}
  aria-label="Generate Share Poster"
>
  <Icon icon="material-symbols:share" size="md" />
  <span>{i18n(I18nKey.shareArticle)}</span>
</button>
</JellyHover>



<button use:floatPassage type="button" class="passage-trigger" hidden aria-haspopup="dialog">
  <Icon icon="material-symbols:share" size="md" />
  {passageLabel}
</button>

<!-- Modal -->
{#if showModal}
  <!-- svelte-ignore a11y-click-events-have-key-events -->
  <!-- svelte-ignore a11y-no-static-element-interactions -->
  <div use:portal class="fixed inset-0 z-9999 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 transition-opacity" on:click={closeModal}>
    <div bind:this={dialog} role="dialog" aria-modal="true" aria-label={passage ? passageLabel : isEnglish ? "Share article" : "分享文章"} tabindex="-1" class="bg-white dark:bg-gray-800 rounded-2xl w-full max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl" style:max-width={passage ? "460px" : shareMode === "article" ? "760px" : "440px"} on:click={(e) => e.stopPropagation()}>
      <div class="flex items-center justify-end px-4 pt-3">
        {#if passage}<h2 class="mr-auto font-bold text-gray-900 dark:text-white">{passageLabel}</h2>{/if}
        <JellyHover profile="control"><button data-jelly-surface class="btn-regular rounded-lg px-3 py-1.5 text-sm" class:passage-close={!!passage} on:click={closeModal}>{isEnglish ? "Close" : "关闭"}</button></JellyHover>
      </div>
      {#if passage}
        <ParagraphShare {passage} title={activeTitle} {author} {pubDate} {url} {siteTitle} cover={currentCoverImage || coverImage} covers={regenerateCoverImages.length ? regenerateCoverImages : coverImages} {themeColor} english={isEnglish} />
      {:else if shareMode === "article"}
        {#key `${activeTitle}-${isEnglish}`}
          <FullArticleShare title={activeTitle} description={activeDescription} {author} {pubDate} {url} {siteTitle} cover={currentCoverImage || coverImage} covers={regenerateCoverImages.length ? regenerateCoverImages : coverImages} {themeColor} english={isEnglish} onBack={() => switchShareMode("poster")} />
        {/key}
      {:else}
      
      <div class="p-6 flex justify-center bg-gray-50 dark:bg-gray-900 min-h-[200px] items-center" aria-busy={generating}>
        {#if posterImage}
          <div class="relative w-full">
            <img src={posterImage} alt="Poster" class="max-w-full h-auto shadow-lg rounded-lg" />
            {#if generating}
              <div class="absolute inset-0 rounded-lg bg-white/75 dark:bg-gray-900/75 flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
                <div class="w-8 h-8 border-2 border-gray-200 rounded-full animate-spin motion-reduce:animate-none" style="border-top-color: {themeColor}"></div>
                <span class="text-sm text-gray-600 dark:text-gray-300">{i18n(I18nKey.generatingPoster)}</span>
              </div>
            {/if}
          </div>
        {:else}
           <div class="flex flex-col items-center gap-3" role="status" aria-live="polite">
             {#if posterError}
               <span class="text-sm text-gray-600 dark:text-gray-300">{i18n(I18nKey.posterGenerationFailed)}</span>
             {:else}
               <div class="w-8 h-8 border-2 border-gray-200 rounded-full animate-spin motion-reduce:animate-none" style="border-top-color: {themeColor}"></div>
               <span class="text-sm text-gray-500">{i18n(I18nKey.generatingPoster)}</span>
             {/if}
           </div>
        {/if}
      </div>
      
      <div class="p-4 border-t border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-3">
        {#if posterError && posterImage}
          <p class="col-span-2 text-sm text-gray-600 dark:text-gray-300 text-center" role="alert">{i18n(I18nKey.posterGenerationFailed)}</p>
        {/if}
        <JellyHover profile="control" class="col-span-2 w-full">
        <button
          data-jelly-surface
          class="w-full py-3 border rounded-xl font-medium flex items-center justify-center gap-2 hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          style="color: {themeColor}; background-color: color-mix(in srgb, {themeColor} 10%, transparent); border-color: color-mix(in srgb, {themeColor} 25%, transparent); outline-color: {themeColor};"
          on:click={() => generatePoster(true)}
          disabled={generating}
        >
          <Icon icon="material-symbols:refresh" size="md" />
          {generating ? i18n(I18nKey.generatingPoster) : i18n(I18nKey.regeneratePoster)}
        </button>
        </JellyHover>
        <JellyHover profile="control" class="w-full">
        <button 
          data-jelly-surface
          class="w-full py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center gap-2"
          on:click={copyLink}
        >
          {#if copied}
            <Icon icon="material-symbols:check" size="md" />
            <span>{i18n(I18nKey.copied)}</span>
          {:else}
            <Icon icon="material-symbols:link" size="md" />
            <span>{i18n(I18nKey.copyLink)}</span>
          {/if}
        </button>
        </JellyHover>
        <JellyHover profile="control" class="w-full">
        <button 
          data-jelly-surface
          class="w-full py-3 text-white rounded-xl font-medium flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-90"
          style="background-color: {themeColor};"
          on:click={downloadPoster}
          disabled={generating || !posterImage}
        >
          <Icon icon="material-symbols:download" size="md" />
          {i18n(I18nKey.savePoster)}
        </button>
        </JellyHover>
        <JellyHover profile="control" class="col-span-2 w-full"><button data-jelly-surface class="poster-switch btn-regular w-full rounded-xl py-3 gap-2" on:click={() => switchShareMode("article")} disabled={generating}><Icon icon="material-symbols:article-outline-rounded" size="md" />{isEnglish ? "Switch to full article image" : "切换分享 · 全文长图"}</button></JellyHover>
      </div>
      {/if}
    </div>
  </div>
{/if}

<style>
.passage-trigger[hidden] { display: none; }
.passage-trigger {
	position: fixed;
	z-index: 1000;
	display: inline-flex;
	align-items: center;
	gap: .45rem;
	white-space: nowrap;
	user-select: none;
	touch-action: manipulation;
	cursor: pointer;
	padding: .6rem .95rem;
	min-height: 44px;
	font-size: max(.87rem, 14px);
	font-weight: 600;
	border-radius: .85rem;
	color: var(--deep-text);
	background: var(--card-bg);
	border: 1px solid color-mix(in srgb, var(--primary) 30%, transparent);
	box-shadow: 0 4px 18px #17253624, 0 1px 3px #17253612;
}
:global(.dark) .passage-trigger, :global(.dark) .passage-close { color: #f1f4fa; }
.passage-trigger::after {
	content: "";
	position: absolute;
	width: .56rem;
	height: .56rem;
	background: inherit;
	left: 50%;
	top: 100%;
	border: inherit;
	border-top: 0;
	border-left: 0;
	transform: translate(-50%, -50%) rotate(45deg);
}
.passage-trigger:global([data-side="below"])::after {
	top: 0;
	transform: translate(-50%, -50%) rotate(225deg);
}
.passage-trigger:focus-visible { outline: 2px solid var(--primary); outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) {
	.passage-trigger:hover { background: var(--btn-regular-bg-hover); }
}
@media (prefers-reduced-motion: no-preference) {
	.passage-trigger { transition: transform .14s ease-out, background-color .14s ease; }
	.passage-trigger:active { transform: scale(.96); }
}
</style>
