---
translationOf: bewlycat-homepage-and-player.md
sourceHash: sha256:c53fc538f96adcafaf8bbe65ab40eee2d8a9b760caf3245cd4b62e359e9b9bca
---

BewlyCat builds on BewlyBewly. Its interface uses Vue 3, and its build configuration uses Vite and UnoCSS. This article covers commit [`f7dd42c`][snapshot], where the extension is at version `1.8.7`. [Project overview][readme] · [Version and dependencies][package]

## The two scripts running on Bilibili pages

The Manifest V3 configuration loads the content script and `inject.global.js` at `document_start` on matching pages. By default, the content script runs in an isolated world. It can read and modify the DOM and communicate with the background script through extension APIs. The other script specifies `world: 'MAIN'`, so it shares the page’s JavaScript environment with Bilibili itself. That is where it records audio nodes created by the player. The scripts use `window.postMessage()` to pass settings into the page, using a dedicated set of fields for the message. [Extension manifest][manifest] · [Page settings protocol][payload] · [Chrome’s execution environments][chrome-worlds]

When the Bewly homepage is enabled, the content script adds `bewly-custom-homepage` and uses CSS to hide Bilibili’s original homepage root. If the original top bar is needed, it is attached to `body`. The extension creates `#bewly` and mounts the Vue application and its component styles in an open shadow root to reduce style interference with the site. Pages and components can load on demand. Icon styles that arrive later are inserted before the UnoCSS utilities, so those utilities can still override the icons’ default dimensions. [Homepage initialization][hide-home] · [Vue entry point][mounting] · [Shadow DOM styles][shadow-css]

```ts
const shadowDOM = container.attachShadow?.({ mode: 'open' }) || container
const resetStyleEl = document.createElement('style')
resetStyleEl.textContent = `${RESET_BEWLY_CSS}`
shadowDOM.appendChild(resetStyleEl)
const disposeShadowStyles =
  (shadowDOM as Node) !== container ? mountShadowStyles(shadowDOM as ShadowRoot) : undefined
shadowDOM.appendChild(root)
```

[Source code][shadow]

The outer application also manages the dock, the top bar, and the content area. Selecting a page from the dock can render its Vue component or open the original Bilibili page in `IframePage`. Favorites, viewing history, and other destinations can each be configured to use either version. [Page selection][page-branch] · [Components and iframes][page-template]

## The page before “Refresh recommendations”

Bewly’s homepage has Web, cookieless Web, and App recommendation modes. In Web mode, the extension sends a message asking the background script to make the request. Both Web modes use the same endpoint. The cookieless entry point sets `credentials: 'omit'`. The returned cards are filtered, deduplicated, and converted to the grid’s `displayData`. Refreshing replaces the whole list. Loading another page appends to the list or first fills gaps left earlier. The list uses a `shallowRef` and is reassigned on update, avoiding deep reactive proxies for the API objects inside individual cards. The code discards an old response if the homepage tab or recommendation mode changed while the request was in flight. [Background message handler][api-bridge] · [Recommendation requests][recommend-transport] · [List updates][transform-feed]

```ts
if (
  !tabState.isCurrent() ||
  version !== requestVersion ||
  recommendationMode !== settings.value.recommendationMode
)
  return
```

[Source code][late-feed]

When filtering leaves very few videos, the scroll area can keep running out of cards. To prevent the grid from repeatedly fetching the next page, the code tracks how many candidates it has seen and how many it has kept. With filtering enabled, automatic pagination pauses once there are at least 100 candidates and the retention rate is still below 60%. The interface then offers a button to load more manually. Each load also depends on the active tab and the current loading state. [Filtering thresholds][feed-limits] · [Pagination guard][feed-guard] · [Manual load button][manual-button]

The Bewly homepage’s back history saves the cards, the refresh count, the pagination position, and recent display records. Going back puts the current batch in the forward history and restores the previous list along with its saved state. Pressing “Refresh recommendations” again starts a new branch from the current state and clears the old forward history. [Refresh and history navigation][reload-feed]

The original Bilibili homepage uses `nativeHomeFeedHistory.ts`. Before a refresh, the code restores the native cards so Bilibili can handle the click normally. It then waits for the card links to change and settle, saving up to five snapshots. When you revisit a snapshot, the extension inserts the cloned nodes before the native cards and temporarily hides the native cards with a class. The original nodes stay in place, so Bilibili’s Vue app can keep updating them in its usual structure. Returning to the newest batch removes the clones and the class. [Recording refreshes][native-history] · [Restoring native cards][native-restore]

```ts
const freshClones = cloneCards(snapshot.clones)
for (const clone of freshClones) parent.insertBefore(clone, anchor)
for (const card of liveCards) card.classList.add(HIDDEN_CLASS)

hiddenNativeCards = liveCards
mountedClones = freshClones
return true
```

[Source code][feed-clones]

## When cards scroll offscreen

The farther you scroll down the homepage, the more cards have been loaded. BewlyCat uses `useCardWindow()` to decide which rows to mount. It leaves a buffer before and after the viewport. The template preserves the height of skipped rows with spacers that span the entire grid. Real cards and spacers share a single `v-for`. Card entries create `VideoCard` components, while spacer entries only set the height. There is also a direct-rendering path for short lists. The grid decides whether to enable windowing based on its configuration, the current page, and the item count. [Window configuration][window-config] · [Grid template][grid-template]

```ts
const renderItems = computed(() => {
  const result: { key: string; height?: number; card?: VideoCardRenderItem }[] = []
  for (const range of cardWindow.ranges.value) {
    if (range.height !== undefined) {
      result.push({ key: `spacer:${range.start}`, height: range.height })
      continue
    }
    for (let index = range.start; index < range.end; index++) {
      const card = createRenderItem(displayItems.value[index], index)
      result.push({ key: `card:${typeof card.key}:${card.key}`, card })
    }
  }
  return result
})
```

[Source code][grid-render]

Video card titles can wrap, and the card orientation and column count can change. With a fixed row height, position errors accumulate as you scroll farther down. `CardRowMetrics` uses a Fenwick tree to track row heights including gaps. Given a row index, it can find the total height above that row. Given a scroll offset, `rowAt()` starts with the largest power-of-two step and narrows down the row from there. Updating a row and looking up an offset both visit only part of the tree. [Row height prefix sums][row-metrics]

```ts
rowAt(offset: number): number {
  const length = this.heights.length
  let row = 0
  let sum = 0
  let step = 1
  while (step * 2 <= length) step *= 2
  for (; step > 0; step = Math.floor(step / 2)) {
    const next = row + step
    if (next <= length && sum + this.tree[next] <= offset) {
      row = next
      sum += this.tree[next]
    }
  }
  return Math.min(row, Math.max(0, length - 1))
}
```

[Source code][row-at]

When a card’s measured size changes, the total height above the visible cards can change too. A window snapshot records the key of a visible card and its distance from the top of the viewport. When restoring the list, it finds the same card and adjusts the scroll position using that distance so switching back to a tab does not land on the wrong row. A sentinel at the bottom of the grid uses `IntersectionObserver` to trigger the next load early. [Scroll anchor][window-anchor] · [Window snapshot][window-snapshot] · [Pagination sentinel][grid-sentinel]

## Immersive playback

When you enter immersive mode from the homepage, the recommendation list stays in an outer Vue component. A Bilibili video page inside an iframe handles playback. Its content script replaces the Bewly widescreen sidebar with homepage recommendations and wires up wheel and keyboard navigation. The iframe sends a next-video message, and the homepage updates `currentKey`. If the user reaches the end of the list and more items are available, the page waits for the next batch before switching. [Player inside the iframe][immersive-in-frame] · [Switching videos from the homepage][immersive-next] · [Waiting for more recommendations][immersive-pending]

With preloading enabled, the template mounts at most two iframes, one for the current video and one for the next. The next video prepares in the background. If Bilibili’s native player starts it early, the extension pauses it. When the next item becomes current, the template keeps its existing video key, reuses that iframe, and removes the previous one. The new video can use the preloaded page and avoid another navigation. [Iframe keys][immersive-template] · [Promoting a preloaded video][immersive-promote] · [Player state][immersive-ready]

```ts
const frameItems = computed(() => {
  const frames: Array<{ item: ImmersiveFeedItem; active: boolean }> = []
  if (currentItem.value) frames.push({ item: currentItem.value, active: true })
  if (preloadKey.value && nextItem.value?.key === preloadKey.value)
    frames.push({ item: nextItem.value, active: false })
  return frames
})
```

[Source code][immersive-frames]

## Loudness normalization in the player

The normalization button sits just after Bilibili’s volume button as a small Vue interface mounted by the content script. Audio processing runs in the page environment. When the player calls `createMediaElementSource()`, the code records which source belongs to which video element. If a source already exists, the extension connects its processing nodes after that source and routes the signal back to the original output. Before taking over, it uses the native player settings to turn off Bilibili’s own normalization. It defers the handoff if the matching control is unavailable. This depends on the structure of the player page. [Player button][audio-button] · [Audio routing][capture-audio] · [Conditions for attaching][attach-audio]

An `AudioWorklet` handles processing. It applies K-weighting to both channels to weight signal energy by frequency, then accumulates it in 100-millisecond blocks. The latest four blocks give a measurement of about 400 milliseconds. The short-term measurement uses up to 30 blocks, or three seconds. The controller gives the former 75% weight and the latter 25%, then computes a gain from the combined loudness and the target. The target defaults to −18 LUFS, and gain is limited to −18 to +6 dB. Silence and very quiet signals freeze the gain to keep it from creeping up during quiet gaps. [Project notes on the algorithm][local-loudness-doc] · [AudioWorklet documentation][audio-worklet]

```js
const loudness = -0.691 + 10 * Math.log10(Math.max(momentary, 1e-12))
this.loudness = loudness
// Freeze in silence (including the first quiet block), never amplify the noise floor.
if (power < 10 ** ((-50 + 0.691) / 10) || loudness < -50 || this.volume < 0.001) {
  this.desiredDb = this.gainDb
  return
}
const reference =
  0.75 * loudness + 0.25 * (-0.691 + 10 * Math.log10(Math.max(shortTerm, 1e-12)))
const desired = Math.max(-18, Math.min(6, (this.target - reference) * this.strength))
if (Math.abs(desired - this.gainDb) > 1) this.desiredDb = desired
this.port.postMessage({
  loudness,
  gainDb: this.gainDb,
  peakReductionDb: 20 * Math.log10(this.limiterGain),
})
```

[Source code][audio-gain]

The applied gain approaches the target gradually. It can drop by up to 8 dB per second and rise by up to 1.5 dB per second. A limiter handles sudden loud sounds. It delays the signal by about 5 milliseconds, measures the largest sample peak in that window, and decides how much to attenuate it. The threshold is about −1 dBFS. When the user lowers the player volume, the loudness measurement compensates while the output still uses the volume-adjusted samples. [Gain smoothing and peak limiting][audio-limiter]

Readings from the audio thread also drive the interface. The controller forwards them at most about once per second, and the control panel accepts only updates for the current page and video source. It maps the past minute of gain readings to an SVG curve. Turning off normalization disconnects the processing nodes and restores the original route. Media sources the extension has already taken over retain a bypass for the original signal. [State for the active media source][audio-history] · [Plot coordinates][audio-curve] · [Disconnecting processing nodes][detach-audio]

```ts
node.port.onmessage = ({ data }) => {
  if (active !== current || video.paused || video.seeking) return
  if (typeof data?.gainDb === 'number' && Number.isFinite(data.gainDb))
    lastGainSnapshot = { mediaKey: activeMediaKey, gainDb: data.gainDb }
  if (performance.now() - lastReport < 1000) return
  lastReport = performance.now()
  status('active', data)
}
```

[Source code][audio-port]

## Rules for favorites folders

A folder can have several rules, and matching any one is enough. Within a rule, the video must satisfy each configured group of conditions, such as uploader, category, and title keyword. One match within each group is enough. Categories are checked against the video’s own category and its parent, and the title is checked using case-insensitive substring matching. Empty rules are skipped. [Favorites folders and rules][favorite-folder]

```ts
export function matchesRule(rule: FavoriteOrganizerRule, video: FavoriteOrganizerVideo): boolean {
  // 没有任何条件的规则不匹配，避免把默认收藏夹整体复制过去。
  if (!hasRuleConditions(rule)) return false
  if (rule.ups.length && !rule.ups.some((up) => up.mid === video.mid)) return false
  if (
    rule.zones.length &&
    !rule.zones.some((tid) => tid === video.tid || tid === zoneParentMap.get(video.tid))
  )
    return false
  if (rule.titleKeywords.length) {
    const title = video.title.toLowerCase()
    if (!rule.titleKeywords.some((keyword) => title.includes(keyword.toLowerCase()))) return false
  }
  return true
}
```

[Source code][favorite-rule]

There are two ways to organize favorites. When the user enables syncing after Bilibili’s like, coin, and favorite action, the page script waits for Bilibili to confirm the favorite. The content script waits one second before adding the video to matching folders that do not already contain it. To organize manually, the extension scans the default favorites folder, skips videos already in the destination, and copies the rest in batches. The original entries remain in their default folder. Successful batches update progress, and switching accounts or canceling stops the operation. [Syncing after the combined action][triple-sync] · [Adding an individual video][favorite-sync] · [Batch organization][favorite-batch]

## Settings open in their own tab

Clicking the browser toolbar icon opens the extension settings. The background script first sends a message asking any existing settings page to report its tab. If a tab responds, the script switches to it and can navigate to the relevant section. The video page, homepage, and settings page can all be open at once. When a page changes a setting, it computes a patch for the top-level fields it changed. [Opening the settings page][options-page]

```ts
function captureLocalChanges() {
  const nextValue = asRecord(cloneValue(state))
  const patch = createTopLevelSettingsStoragePatch(observedValue, nextValue)
  observedValue = nextValue
  if (!isSettingsStoragePatchEmpty(patch))
    queuedPatch = mergeSettingsStoragePatches(queuedPatch, patch)
}
```

[Source code][patch]

The background script queues the patches and applies them to the currently stored settings one at a time. For instance, if the settings page has just changed the theme while an older video page only changes a playback preference, the background script receives the playback field and avoids overwriting the new theme with an old configuration. After the client receives the result, it reapplies patches that are still in flight or pending to its local view. The background script uses the client ID and operation number to identify processed requests and an `epoch` to reject updates from an older settings generation. The merge works at the top level. A nested value is written back as part of its top-level field. [Merging settings in the background][settings-apply] · [Updating the local interface][settings-render]

```ts
function enqueueSettingsWrite<T>(operation: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(operation, operation)
  writeQueue = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}
```

[Source code][queue]

---

The code excerpts are from BewlyCat. See the repository for the project’s origins and license. [BewlyCat project overview][readme] · [License][license]

[snapshot]: https://github.com/keleus/BewlyCat/commit/f7dd42caeb67811e570cbf309fef80bb04b7dcdb
[readme]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/README.md#L1-L10
[package]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/package.json#L1-L42
[manifest]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/manifest.ts#L16-L75
[payload]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/pageSettingsProtocol.ts#L65-L108
[chrome-worlds]: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
[hide-home]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/index.ts#L2019-L2102
[mounting]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/index.ts#L2260-L2286
[shadow-css]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/shadowStyles.ts#L48-L95
[shadow]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/index.ts#L2250-L2256
[page-branch]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/App.vue#L1351-L1370
[page-template]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/App.vue#L2394-L2444
[recommend-transport]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/background/messageListeners/api/video.ts#L27-L43
[api-bridge]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/background/messageListeners/api/index.ts#L40-L49
[transform-feed]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L1835-L1896
[late-feed]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L1707-L1712
[feed-limits]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L288-L292
[feed-guard]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L366-L376
[manual-button]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L2368-L2403
[reload-feed]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ForYou.vue#L1437-L1515
[native-history]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/features/nativeHomeFeedHistory.ts#L174-L264
[native-restore]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/features/nativeHomeFeedHistory.ts#L55-L85
[feed-clones]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/features/nativeHomeFeedHistory.ts#L79-L85
[window-config]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/VideoCardGrid.vue#L1206-L1269
[grid-template]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/VideoCardGrid.vue#L1616-L1655
[grid-render]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/VideoCardGrid.vue#L1272-L1285
[row-metrics]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/cardRowMetrics.ts#L1-L55
[row-at]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/cardRowMetrics.ts#L58-L72
[window-anchor]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/composables/useCardWindow.ts#L205-L256
[window-snapshot]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/composables/useCardWindow.ts#L993-L1000
[grid-sentinel]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/VideoCardGrid.vue#L492-L526
[audio-button]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/localLoudnessControl.ts#L81-L105
[capture-audio]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudness.ts#L181-L255
[attach-audio]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudness.ts#L553-L653
[local-loudness-doc]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/docs/local-loudness.md#L9-L27
[audio-worklet]: https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet
[audio-gain]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudnessProcessor.js#L111-L126
[audio-limiter]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudnessProcessor.js#L129-L173
[audio-history]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/PlayerLoudnessControl.vue#L216-L249
[audio-curve]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/components/PlayerLoudnessControl.vue#L21-L34
[detach-audio]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudness.ts#L257-L275
[audio-port]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/inject/audio/localLoudness.ts#L666-L673
[favorite-folder]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/favoriteOrganizer.ts#L146-L156
[favorite-rule]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/favoriteOrganizer.ts#L94-L108
[triple-sync]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/features/favoriteOrganizerTripleSync.ts#L9-L51
[favorite-sync]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/favoriteOrganizer.ts#L276-L305
[favorite-batch]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/utils/favoriteOrganizer.ts#L430-L506
[options-page]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/background/settingsPage.ts#L19-L80
[patch]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/composables/useSettingsStorage.ts#L148-L154
[settings-apply]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/background/settingsStorageCoordinator.ts#L204-L281
[settings-render]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/composables/useSettingsStorage.ts#L148-L173
[queue]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/background/settingsStorageCoordinator.ts#L93-L100
[license]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/LICENSE
[immersive-in-frame]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/immersiveFeedFrame.ts#L588-L609
[immersive-next]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ImmersiveFeed/ImmersiveFeed.vue#L258-L329
[immersive-template]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ImmersiveFeed/ImmersiveFeed.vue#L391-L406
[immersive-promote]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ImmersiveFeed/ImmersiveFeed.vue#L144-L188
[immersive-ready]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/immersiveFeedFrame.ts#L385-L425
[immersive-frames]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ImmersiveFeed/ImmersiveFeed.vue#L82-L88
[immersive-pending]: https://github.com/keleus/BewlyCat/blob/f7dd42caeb67811e570cbf309fef80bb04b7dcdb/src/contentScripts/views/Home/components/ImmersiveFeed/ImmersiveFeed.vue#L115-L129
