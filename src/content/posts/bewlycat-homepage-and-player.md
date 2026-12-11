---
title: BewlyCat 的首页和播放器
titleEn: BewlyCat’s Homepage and Player
published: 2026-12-11
description: 美化！
descriptionEn: A visual upgrade!
image: random
tags: [BewlyCat, B站, 浏览器扩展]
tagsEn: [BewlyCat, Bilibili, Browser Extensions]
category: 前端开发
categoryEn: Front-end Development
author: Sky
comment: true
draft: false
---

BewlyCat 基于 BewlyBewly 开发，界面用 Vue 3，构建配置里用了 Vite 和 UnoCSS。本文对应 [`f7dd42c`][snapshot]，该提交的扩展版本是 `1.8.7`。[项目说明][readme] · [版本与依赖][package]

## B 站页面里的两套脚本

浏览器一打开匹配的页面，就按 Manifest V3 清单在 `document_start` 加载内容脚本和 `inject.global.js`。内容脚本默认运行在隔离环境，能读写页面 DOM，也能通过扩展 API 跟后台通信。另一份脚本指定了 `world: 'MAIN'`，与 B 站本身的 JavaScript 处在同一个环境。像记录播放器创建的音频节点这类工作，就放在后者。两份脚本用 `window.postMessage()` 交接页面需要的设置，发送前会整理出一份专门的字段清单。[扩展清单][manifest] · [页面设置协议][payload] · [Chrome 的执行环境说明][chrome-worlds]

启用 Bewly 首页后，内容脚本会给页面加上 `bewly-custom-homepage`，用 CSS 隐藏 B 站原来的首页根节点。需要原版顶栏时，再把它挂到 `body`。扩展会创建 `#bewly`，把 Vue 应用和组件样式一起挂进它开放的 Shadow Root，减少和站点样式互相影响。页面和组件可以按需加载，晚到的图标样式会插在 UnoCSS 工具类之前，让宽高工具类仍能覆盖图标的默认尺寸。[首页挂载][hide-home] · [Vue 入口][mounting] · [Shadow DOM 样式][shadow-css]

```ts
const shadowDOM = container.attachShadow?.({ mode: 'open' }) || container
const resetStyleEl = document.createElement('style')
resetStyleEl.textContent = `${RESET_BEWLY_CSS}`
shadowDOM.appendChild(resetStyleEl)
const disposeShadowStyles =
  (shadowDOM as Node) !== container ? mountShadowStyles(shadowDOM as ShadowRoot) : undefined
shadowDOM.appendChild(root)
```

[源码][shadow]

外层应用还管着 Dock、顶栏和内容区。Dock 选中某个页面后，内容区可以渲染对应的 Vue 组件，也可以将 B 站原版页面放在 `IframePage` 里。收藏、历史等入口可以分别设置用哪个页面。[页面选择][page-branch] · [组件与 iframe][page-template]

## 「换一换」之前的一页

Bewly 首页推荐有 Web、无 Cookie 的 Web 和 App 模式。Web 推荐通过扩展消息交给后台请求。两种 Web 模式用的是同一个接口，无 Cookie 的入口明确设了 `credentials: 'omit'`。返回的卡片要经过筛选和去重，再转成网格接受的 `displayData`。刷新后整批替换列表，续页时追加，或者先补上之前留下的空位。列表用的是 `shallowRef`，更新时重新赋值，每张卡片里的接口对象也就省去了深层响应式代理。请求在路上时如果切了首页标签或推荐模式，旧响应回来后会被丢掉。[后台消息入口][api-bridge] · [推荐接口][recommend-transport] · [列表更新][transform-feed]

```ts
if (
  !tabState.isCurrent() ||
  version !== requestVersion ||
  recommendationMode !== settings.value.recommendationMode
)
  return
```

[源码][late-feed]

筛选只留下很少的视频时，滚动区会一直缺卡片。为避免网格接连触发续页，代码会记下候选数和保留数。开启筛选后，候选累计到至少 100 条、保留比例仍低于 60% 时，常规自动续页暂停，界面会给出手动加载按钮。单次加载也会受当前标签和加载状态等条件约束。[筛选阈值][feed-limits] · [续页判断][feed-guard] · [手动加载入口][manual-button]

Bewly 首页的后退缓存里，除了卡片，还有刷新计数、续页位置和最近的展示记录。翻回上一次时，把当前那批数据放进前进缓存，再把上一批的列表和这些字段一起取回来。下一次再点「换一换」，就从当前状态开启新的分支，原来的前进缓存随之清空。[刷新与回退][reload-feed]

原版首页走的是 `nativeHomeFeedHistory.ts`。点「换一换」前先恢复原生卡片，让 B 站照常接收这次点击。之后等卡片链接变更并稳定下来，最多留五份快照。翻到其中一份时，扩展把克隆的节点插在原生卡片前面，再用类名暂时隐藏原生卡片。原节点还在原位，B 站的 Vue 可以继续按原来的结构更新。回到最新一批时，删掉副本、撤掉隐藏类就行。[记录换一换][native-history] · [恢复原版卡片][native-restore]

```ts
const freshClones = cloneCards(snapshot.clones)
for (const clone of freshClones) parent.insertBefore(clone, anchor)
for (const card of liveCards) card.classList.add(HIDDEN_CLASS)

hiddenNativeCards = liveCards
mountedClones = freshClones
return true
```

[源码][feed-clones]

## 卡片滚出屏幕后...

首页的列表越往下滚，加载过的卡片越多。BewlyCat 用 `useCardWindow()` 管理需要挂载的行。视口前后留出一段缓冲，跳过的行在模板里用一个横跨整行的占位块撑住高度。真正的卡片和占位块放在同一个 `v-for` 里，卡片项会创建 `VideoCard`，占位项只设置高度。短列表还有直接渲染的路径，网格按配置、所在页面和条目数决定是否启用这套机制。[窗口配置][window-config] · [网格模板][grid-template]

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

[源码][grid-render]

视频卡片的标题会换行，横排、竖排和列数也能改。只用固定行高累加，越往下滚，位置就越容易算偏。`CardRowMetrics` 用树状数组维护含行间距的高度。给一个行号，可以求它上方一共多少像素。反过来，给一个滚动偏移，`rowAt()` 就从最大的二次幂步长开始试，逐次缩小步长，把所在行找出来。更新一行和查偏移都只需访问树上的一部分节点。[行高前缀和][row-metrics]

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

[源码][row-at]

卡片测量值更新后，列表上方的总高度也可能跟着变。窗口快照会记下可见卡片的 key 和它距视口顶部的距离。恢复时找到同一张卡片，用这段距离修正滚动位置，避免切回标签后落到隔壁一行。加载下一页则由网格底部的哨兵和 `IntersectionObserver` 提前触发。[滚动锚点][window-anchor] · [窗口快照][window-snapshot] · [续页哨兵][grid-sentinel]

## 沉浸式播放

从首页进入沉浸式模式后，推荐列表还在外面的 Vue 组件里。播放则交给 iframe 里的 B 站视频页，里面的内容脚本把 Bewly 宽屏的侧栏换成首页推荐，再接上滚轮和键盘切换。iframe 发出下一条的消息，由首页改 `currentKey`。列表翻到末尾还有数据可取时，先等续页，再继续切换。[iframe 内的播放器][immersive-in-frame] · [首页的切换逻辑][immersive-next] · [等待续页][immersive-pending]

开启预加载时，模板最多挂当前视频和下一条。下一条先在后台准备，原生播放器试图提前开播时会被暂停。等它成为当前项，模板仍用原来的视频 key，直接复用那个 iframe，只移走前一个。提前加载的页面就能接着用，切过去时也省了一次导航。[iframe 的 key][immersive-template] · [预加载转为当前页][immersive-promote] · [播放器状态][immersive-ready]

```ts
const frameItems = computed(() => {
  const frames: Array<{ item: ImmersiveFeedItem; active: boolean }> = []
  if (currentItem.value) frames.push({ item: currentItem.value, active: true })
  if (preloadKey.value && nextItem.value?.key === preloadKey.value)
    frames.push({ item: nextItem.value, active: false })
  return frames
})
```

[源码][immersive-frames]

## 播放器里的音量均衡

音量均衡的按钮插在 B 站原有音量按钮后面，是内容脚本单独挂的一小块 Vue 界面。处理声音的代码在页面环境里。它从播放器调用 `createMediaElementSource()` 时记录视频元素和音源的对应关系。如果已经有音源，会在它后面接入自己的处理节点，再接回原来的输出端。接管前得先通过原生播放器的设置关掉 B 站自己的均衡，找不到对应控件时就暂缓接管。这一步依赖播放器页面的结构。[播放器按钮][audio-button] · [音频连接][capture-audio] · [接入条件][attach-audio]

处理节点是一个 `AudioWorklet`。它先对双声道做 K-weighting，按频率对声能加权，再每 100 毫秒累计一个小块。最近四块给出约 400 毫秒的测量，短时测量最多用 30 块，也就是三秒。控制器给前者 75% 的权重，给后者 25%，用混合后的响度和目标值算增益。默认目标是 −18 LUFS，增益被限制在 −18 到 +6 dB。静音或很轻的信号会冻结增益，防止安静的间隙一直被往上推。[项目算法说明][local-loudness-doc] · [AudioWorklet 文档][audio-worklet]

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

[源码][audio-gain]

实际增益逐步靠近目标，降低最快 8 dB/s，回升最快 1.5 dB/s。突发大声由后面的限幅器处理。它把样本延迟约 5 毫秒输出，先看看这小段里最大的采样峰值，再决定压多少，阈值约为 −1 dBFS。用户调小播放器音量时，测量会补偿这一变化，输出则仍使用用户音量后的样本。[增益调整与采样限幅][audio-limiter]

从音频线程发回来的数字也用在界面上。控制器最多约每秒转发一次，控制栏只收当前页面和当前视频源对应的状态。最近一分钟的增益读数被映射成 SVG 曲线。关掉均衡时，控制器断开处理节点并把原来的线路接回去，已经由扩展接管的媒体音源则保留一条原声旁路。[视频源相关状态][audio-history] · [曲线坐标][audio-curve] · [处理节点解绑][detach-audio]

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

[源码][audio-port]

## 收藏夹规则

一个收藏夹可以有多条规则，只要有一条命中就算匹配。单条规则里，UP 主、分区和标题关键词这几类，只要填了就得满足。同一类里的多个选项命中一个即可。分区会跟视频的当前分区及其父分区比较，标题以不区分大小写的子串判断。空规则会被跳过。[收藏夹与规则][favorite-folder]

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

[源码][favorite-rule]

收藏整理有两个入口。用户开启三连后同步时，页面脚本等到 B 站返回收藏成功，内容脚本等一秒，再把这条视频加入命中且尚未收藏过它的目标夹。手动整理则从默认收藏夹扫描视频，先减掉目标夹里已有的，再分批复制。复制时仍保留默认收藏夹里的原条目。每批成功后累计进度，切换账号或取消时停止继续处理。[三连后同步][triple-sync] · [单条加入][favorite-sync] · [批量整理][favorite-batch]

## 设置单独开一页

点浏览器工具栏图标会打开扩展设置。后台先发一条消息，让已有的设置页自报标签页位置，找到了就切过去，需要时还能定位对应小节。视频页、首页和设置页可以同时打开。修改设置时，各处会把这次变动算成顶层字段补丁。[设置页打开流程][options-page]

```ts
function captureLocalChanges() {
  const nextValue = asRecord(cloneValue(state))
  const patch = createTopLevelSettingsStoragePatch(observedValue, nextValue)
  observedValue = nextValue
  if (!isSettingsStoragePatchEmpty(patch))
    queuedPatch = mergeSettingsStoragePatches(queuedPatch, patch)
}
```

[源码][patch]

后台把这些补丁一件件排队，读出当前存储的设置，再应用补丁。比如设置页刚改了主题，旧的视频页这时只改播放器偏好，后台收到的是播放器字段，避免拿整份旧配置盖回去。客户端拿到后台的结果后，还会把在途和待发的本地改动叠回界面。后台通过客户端 ID 和操作编号识别已经处理过的请求，靠 `epoch` 拒绝属于旧一轮设置的写入。这里的粒度是顶层字段，同一字段的嵌套内容会随该字段一并写回。[后台合并][settings-apply] · [本地界面更新][settings-render]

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

[源码][queue]

---

源码摘录来自 BewlyCat，项目来源及许可见仓库说明。[BewlyCat 项目说明][readme] · [许可证][license]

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
