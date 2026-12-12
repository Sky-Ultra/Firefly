# Repository Guidelines

## Active repository and deployment

The active independent repository is `Sky-Ultra/Firefly` (repository ID 1439447294). `Sky-Ultra/Firefly-Legacy` is the retained original fork and backup at `aeb2df630294b088d316aba3f5c999aa222e5b2e`; do not send normal changes or automated deployments there. Local `origin/master` and the existing Cloudflare `firefly` Worker must use the active repository. Preserve the existing Worker, routes, private Durable Object namespace and external comment service when adjusting Git integration. See `docs/REPOSITORY-MIGRATION.md`.

## Private article server protection

The owner explicitly authorized reopening after the 2026-10-30 server migration, with existing passwords unchanged and the daily limit reset at 04:00 Asia/Shanghai. Equal-password articles share a server quota per IP/signed browser identity; different passwords count independently. Since 2026-11-14, the long-night-love-letter password group has six failures per week, resetting Monday 04:00 Asia/Shanghai across both verification stages. Other groups retain five failures per day at 04:00. Preserve current stored failures and reservations when migrating schedules. Use the owner import tool to derive private password groups and preserve existing counts. Published password-protected articles must use the private backend; never restore or publish their plaintext, offline-decryptable ciphertext, password verifiers or management signing key in public sources/assets. Keep the private namespace/binding/migration stable and historical preview URLs disabled. See `docs/SERVER-PRIVATE-ARTICLES.md`. Old pre-migration deployment records are for recovery reference, not a safe public rollback target.

## Project Structure & Module Organization

Firefly is an Astro 7 site with Svelte islands and TypeScript configuration. Main source code lives in `src/`: routes in `src/pages`, layouts in `src/layouts`, reusable UI in `src/components`, styles in `src/styles`, content in `src/content`, helpers in `src/utils`, and Markdown/HTML plugins in `src/plugins`. Site configuration is split across `src/config` with matching type definitions in `src/types`; prefer imports from `@/config` when available. Static files served directly belong in `public`, source-managed images in `src/assets`, docs in `docs` and `Firefly-Docs`, and automation in `scripts`.

## Build, Test, and Development Commands

Use exactly `pnpm@9.14.4` (the `packageManager` and `engines.pnpm` fields); Cloudflare and GitHub use this version. Do not use a different global pnpm major: it may ignore this project's package-level overrides and security patches. Use Corepack or an isolated official pnpm 9.14.4 installation when needed. Install with `pnpm install --frozen-lockfile`. The `preinstall` script also enforces the pnpm package manager.

- `pnpm dev` or `pnpm start`: run the local Astro dev server.
- `pnpm check`: run Astro diagnostics.
- `pnpm type-check`: run TypeScript with `--noEmit`.
- `pnpm format`: format `src` with Biome.
- `pnpm lint`: run Biome checks and safe fixes on `src`.
- `pnpm build`: generate icons, LQIPs, the Astro build, font subsets, and Pagefind search output in `dist`.
- `pnpm preview`: preview the production build locally.
- `pnpm new-post`: scaffold a new content post.

## Coding Style & Naming Conventions

### Ongoing bilingual changelog

For each site update, consider whether visitors would benefit from knowing what changed. Include worthwhile features, new projects, visible design or interaction changes, and meaningful fixes in the same update without waiting for a separate request. Use judgment. Routine Moments posts, internal maintenance, and private details generally stay out. Continue recording public article releases and respect explicit requests to skip, remove, or revise entries.

Read the nearby entries in `src/content/posts/personal-website-changelog.md` before writing. Use the November 18–December 12, 2026 entries as a voice reference. Keep small fixes brief. For major changes, explain what prompted them, where to find the feature, or what to try. Use “我们” for site changes and “我” for personal asides where natural. Keep the occasional playful aside or callback grounded in the actual change. Avoid invented experiences and forced jokes.

Use the release date in Asia/Shanghai for site changes and the article's publication date for article releases. Merge into a single chronological heading per day, retaining existing wording, dates, and article records without duplication. Mirror new entries in `src/content/translations/personal-website-changelog.en.md` with the same dates, order, links, and emphasis in natural English. Keep `updated` at the latest entry date and refresh `sourceHash` with `computeSourceHash` from `scripts/lib/post-translation-validator.ts`. Verify both languages in the changelog and activity timeline.

Every entry also belongs on the interactive changelog at `/changelog/` (动态 → 更新日志). The two Markdown files above supply the article, the activity feed, and the interactive graph and timeline through `getSiteTimeline()` and `buildBoardEntries()`. Append one matching top-level bullet per language under the same date so existing card IDs stay stable. Keep the full text in Markdown. Check the generated card title, topic, related entries and links back to the day's log in both languages. Where useful, provide a concise bilingual card title or a specific topic in `src/utils/changelog-board.ts` without copying the body. Cover major releases in the graph and the “重要更新” filter. Verify `tests/changelog-board.test.ts` and the built page before publishing.

Check the animated connections (飞线) for every new or revised entry. Identify earlier updates to the same feature and reuse or refine their shared topics in `src/utils/changelog-board.ts` so the graph connects them. Avoid incidental keyword matches and leave unrelated entries unconnected. In the unfiltered graph, hover or keyboard-focus the card and verify that arrows fly from older to newer entries and the Chinese and English labels describe the connection. Check the related cards in the mobile detail view too.

When publishing changelog entries, link mentioned articles, site pages, and features with an existing public destination to their actual site URL. This includes the About Me page (`/about/`), Tools (`/tools/`), Places (`/places/`), and Games (`/games/`). Preserve the author's wording and dates, keep the paired English changelog synchronized, and do not invent destinations for features without a public page.

Highlight every “重要更新” label with `<mark class="theme-highlight">重要更新</mark>` and its English “Major update” counterpart with the same class. Highlight only the label, not the following colon or the rest of the entry, and reuse the existing theme-aware highlighter.

### Site-specific visual consistency

On screens below 1024px, the floating music player is hidden by default and can be enabled through the music widget's floating-player toggle. Store mobile visibility separately from desktop visibility, remember explicit choices, and keep the shared audio manager unchanged.

New sidebar widgets and card-style components must continue the site's pale outline motif and gentle hover finish. Reuse `SidebarDecoration.astro` and the existing styles; choose a motif relevant to the component, with the blossom fallback for new widgets. Keep card backgrounds opaque in normal wallpaper modes; only on the homepage in fullscreen transparent (overlay) mode, sidebar cards follow the shared --card-bg-transparent value. Preserve the original opaque sidebars and wallpaper behavior on article and other pages in classic mode. Fairytale is the default fullscreen presentation for new and returning visitors. Its one-time rollout selects fullscreen Fairytale while preserving visual settings. Respect subsequent user choices and scope its background and card-opacity styles to the Fairytale layout. Keep decorations non-interactive and hidden from assistive technology, and retain reduced-motion support. Article cards share this finish via `post-card-decoration.css`. Do not add decoration over reading content or obscure controls.

For emoji or sticker assets newly added or explicitly refreshed anywhere on the site (including Moments), inspect and remove any external matte/background color before publication, regardless of its color. Use real-alpha PNG/WebP (or an animation-preserving transparent format), keeping the original subject colors, white details, linework, aspect ratio and animation frames/timing. Retain the original source for recovery and check edges over light, theme-colored, dark and fairytale glass surfaces. Never simulate removal with CSS blend modes/filters or spread an emoji beyond the positions explicitly requested by the user. Existing transparent assets do not need another cutout.

The homepage banner title stays plain, without stickers or character companions. Do not restore the removed homepage sticker, nine-character row, or characters flanking the homepage title. Preserve the profile card's two character companions and reusable draggable-sticker support unless the user asks to remove them.

Biome is the formatter and linter. It uses tabs for indentation and double quotes for JavaScript/TypeScript strings. Keep Astro and Svelte components in `PascalCase` (`PostCard.astro`, `ArchivePanel.svelte`), config modules in `camelCase` ending with `Config.ts`, and utilities in descriptive kebab case such as `date-utils.ts`. Keep `src/types` aligned with `src/config`. Avoid unrelated formatting churn.

## Testing Guidelines

There is no dedicated unit-test framework configured. Before submitting changes, run `pnpm check`, `pnpm type-check`, and `pnpm build` for rendering, content, or generated asset work. For visual or interactive changes, verify with `pnpm dev` or `pnpm preview` and include screenshots in the PR. Name future tests near the feature they cover, using the local file name as the stem.

## Commit & Pull Request Guidelines

Use Conventional Commits, matching the current history: `feat: ...`, `fix: ...`, and `chore: ...`. Keep commits and PRs focused on one concern. PRs should include a concise summary, linked issues when relevant, validation commands run, and screenshots for UI changes. Discuss major features or design changes in an issue or discussion before implementation.

## Security & Configuration Tips

Do not commit secrets, tokens, or service keys in config files. Keep deployment-specific settings in the target platform environment, and review generated files such as `dist`, `src/constants/lqips.json`, and `src/constants/icons.ts` before committing them.

Embedded standalone pages must namespace document styles to their own root class and keep their document-only CSS and bridge scripts inline. Do not let their root font, palette, background, or element resets enter article route assets.
