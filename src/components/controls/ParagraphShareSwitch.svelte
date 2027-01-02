<script lang="ts">
import { onMount } from "svelte";
import Icon from "@/components/common/Icon.svelte";
import {
	setParagraphShare,
	watchParagraphShare,
} from "@/utils/paragraph-share-preference";

let enabled = $state(false);
onMount(() =>
	watchParagraphShare((value) => {
		enabled = value;
	}),
);
</script>

<button type="button" role="switch" aria-checked={enabled} aria-labelledby="paragraph-share-name"
	aria-describedby="paragraph-share-help" onclick={() => setParagraphShare(!enabled)}
	class="paragraph-share-switch">
	<Icon icon="material-symbols:format-quote-rounded" size="xl" />
	<span class="copy">
		<span id="paragraph-share-name" data-i18n-zh="段落分享" data-i18n-en="Share passages">段落分享</span>
		<span id="paragraph-share-help" data-i18n-zh="选中正文，生成摘录图片" data-i18n-en="Select text to make an image">选中正文，生成摘录图片</span>
	</span>
	<span aria-hidden="true" class="track"></span>
</button>

<style>
.paragraph-share-switch {
	display: flex;
	align-items: center;
	width: 100%;
	gap: .6rem;
	padding: .65rem .8rem;
	margin: 0 0 .55rem;
	border-radius: .75rem;
	text-align: left;
	background: color-mix(in srgb, var(--primary) 7%, var(--card-bg));
	color: var(--deep-text);
	cursor: pointer;
	transition: background-color 150ms ease, transform 150ms cubic-bezier(.23, 1, .32, 1);
}
:global(.dark) .paragraph-share-switch { color: #f1f4fa; }
.copy { display: grid; flex: 1; gap: .1rem; font-weight: 650; font-size: max(.88rem, 13px); line-height: 1.4; }
#paragraph-share-help { font-weight: 400; font-size: max(.75rem, 12px); opacity: .72; }
.track { flex: none; width: 2.6rem; border-radius: 2rem; padding: .2rem; background: color-mix(in srgb, currentColor 32%, transparent); transition: background-color .16s ease; }
.track::after { display: block; content: ""; width: 1.1rem; height: 1.1rem; border-radius: 50%; background: white; box-shadow: 0 1px 3px #0002; transition: transform .18s cubic-bezier(.23,1,.32,1); }
[aria-checked=true] .track { background: var(--primary); }
[aria-checked=true] .track::after { transform: translateX(1.1rem); }
button:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) {
	button:hover { background-color: var(--btn-regular-bg-hover); }
}
@media (prefers-reduced-motion: no-preference) { button:active { transform: scale(.98); } }
@media (prefers-reduced-motion: reduce) { button, .track, .track::after { transition: none; } }
</style>
