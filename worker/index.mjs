export { PrivateArticleBackend } from "./private-store.mjs";

import { privateRequest } from "./gateway.mjs";
export { OurStoryBackend } from "../our-story/backend.mjs";
import { PUBLIC_SITE_ONLINE } from "./site-state.mjs";
export default {
	fetch(request, env) {
		const url = new URL(request.url);
		if (PUBLIC_SITE_ONLINE && url.pathname.startsWith("/api/story/")) {
			const local = ["localhost", "127.0.0.1"].includes(url.hostname);
			if (!local && (url.hostname !== "xiaoxiaoboluo.cn" || url.protocol !== "https:")) {
				return new Response(null, {status: 404});
			}
			return env.OUR_STORY.get(env.OUR_STORY.idFromName("shared-story-v1")).fetch(request);
		}
		return privateRequest(request, env);
	},
};
