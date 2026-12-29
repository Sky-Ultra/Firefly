import { getImage } from "astro:assets";
import type { ImageMetadata } from "astro";
import avatar from "@/assets/images/avatar.avif";

// The standalone editor only needs static image URLs. The full-size recipe
// matches the existing article posters so Astro can reuse the same files.
const images = import.meta.glob<ImageMetadata>(
	"../../Useing Picture/**/*.{png,jpg,jpeg,webp,avif}",
	{ eager: true, import: "default" },
);

export const prerender = true;

export async function GET(): Promise<Response> {
	const covers = await Promise.all(
		Object.entries(images).map(async ([path, src]) => {
			const [preview, poster] = await Promise.all(
				[320, 1800].map((width) =>
					getImage({
						src,
						width: Math.min(width, src.width),
						format: "webp",
						quality: width === 320 ? 78 : 95,
					}),
				),
			);
			return {
				id: path.split("/").at(-1),
				thumb: preview.src,
				url: poster.src,
			};
		}),
	);
	const sample = await getImage({ src: avatar, width: 256, format: "webp" });
	return Response.json({ covers, avatar: sample.src });
}
