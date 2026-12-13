# 本人项目部署（2026-10-26）

按用户要求，以下文件夹的当前工作内容作为独立静态网站部署；路径为原文件夹名去掉空格，保留大小写。

| 本地来源 | 主站路径 | 发行版本 | 内容 |
| --- | --- | --- | --- |
| `E:\Codex Project\Rhine Wuwa` | `/RhineWuwa/` | `414a906816e78297` | 115 份鸣潮档案及 TXT |
| `E:\Codex Project\Rhine ZZZ` | `/RhineZZZ/` | `714033d1abf67cdd` | 72 份绝区零档案及 TXT |
| `E:\Codex Project\Sticker website` | `/Stickerwebsite/` | 当前运行文件快照 | 贴点照片贴纸工作台 |

## 发布边界

- 入口位于神器库 `/tools/` 的“本人项目”，继续新标签页打开。保留原有 Rhine Genshin 卡片和金色高光；不增加主导航入口，不调整 Rhine StarRail。
- 主站发布目录为 `public/RhineWuwa/`、`public/RhineZZZ/`、`public/Stickerwebsite/`，由现有 Astro 构建复制至 `dist`，继续沿用 `Sky-Ultra/Firefly` 的 master 和 Cloudflare firefly 自动发布。无需另启服务或修改 DNS。
- 保留三个网站各自的页面、动画和功能，未把它们改成主站文章。独立页面继续排除站内全文搜索和搜索引擎索引。
- 只发布公开运行资源，不复制源码仓库、依赖、工作记录、测试、启动脚本或本机服务脚本。档案站保留上游 MIT、Rolling Number、MiSans 与音频来源；未发布 Novecento 独立授权字体。

## 从最新文件夹重新生成

档案站先执行自身 prebuild，重新生成目录、完整正文及 TXT，再通过各自内容、视口和 TypeScript 检查。使用现有 Vite，分别指定 `--base /RhineWuwa/` 和 `--base /RhineZZZ/`，输出到各自工程内 `work/firefly-deployment/site`。没有覆盖原项目的 dist，也没有提交或重置其原有工作区改动。

发行 HTML 增加 noindex；Manifest 的 id、scope、start_url 限定在对应路径。在最终 HTML、Manifest 与许可证就绪后重新计算 PWA 版本。沿用原 worker 的路径内缓存与更新逻辑，收藏和偏好使用原项目独立存储键。

主站只接收 pwa-build.json 列出的文件，另附 sw.js、pwa-build.json、update.html 与 update.js。每份离线清单中的文件必须存在、非空且小于 25 MiB；Git 对三个发行目录保留原始字节。后续更新应重新生成完整发行包后替换对应目录，不要只覆盖单个 bundle。

贴纸站是无构建、无运行依赖的静态应用。只复制原静态服务器公开的 HTML、CSS、JS 及 assets；照片编辑和导出继续在访客浏览器内完成。响应头保留其原静态服务器的 CSP、Referrer-Policy 和 nosniff，路径内文件重新验证缓存。

## 移除

如用户要求移除一个项目，删除其对应 public 目录，移除 toolsConfig.ts 中的该项、该路径的 _headers 规则及 .gitattributes 规则，再调整对应部署测试并正常发布即可；其他项目独立保留。已安装的离线应用可能仍有用户设备上的副本。

## 同批更新

- 朋友圈新增 2026-10-23 两条：18:56“蜉蝣不识千秋夜，也借星光渡此生”，20:12“花开未敢传心事，花落方知春已深。”；时区为 Australia/Sydney，保留原有动态。
- 首页原本电脑、手机各 10 张轮播，初次更新为各 16 张，后续按用户要求增加到当前各 21 张，通过 common.carousel.count 配置。图库继续自动扫描且分设备独立，新增照片在下次构建后加入候选池。
- 首页壁纸输出高清 WebP，质量 92，电脑最长宽 3200、手机最长宽 1440，均不放大原图。文章封面、海报和原图地址保留原有用途。
- 轮播优先加载当前与下一张，只保留相邻三张的解码资源；后台暂停并保留用户暂停选择，跨设备断点重新准备对应图库，表单输入不触发快捷键。
- 构建后验证首页图库公开的原图地址，补齐 Astro 对重复来源图像可能漏出的原始文件。该步骤只读两个指定图库并写入 dist/_astro，保留原始字节；修复此前 6 张默认 AVIF 原图的 404。

## 思想之间 · 哲学倾向测试（2026-11-23）

从神器库的“本人项目”或 [哲学倾向测试](https://xiaoxiaoboluo.cn/PhilosophyTest/) 打开。更新时从 `E:\Codex Project\Philosophy Test` 同步入口、样式、脚本和 `assets/`，保留入口的索引设置。

![哲学测试独立首页](images/philosophy-test.webp)

## 花迹乘风 · Petalwake（2026-12-05）

游戏位于 `/Petalwake/`。站主修改的版本放在神器库「本人项目」首位，并与 Rhine Genshin 共用金色高光和流星。游戏使用桌面键鼠或手柄，独立页面不参与站内搜索或搜索引擎索引。

更新时，在 Firefly 根目录重新打包本地游戏项目。脚本只读取原目录，验证每个静态文件符合 Cloudflare 的 25 MiB 上限，再完整替换 `public/Petalwake/`。这里随游戏发布原作和 Three.js 的许可证，资源和浏览器侧模块由现有 `firefly` Worker 作为静态文件提供。

```powershell
node scripts/sync-petalwake.mjs 'E:\Codex Project\Petalwake-2\petalwake-2\petalwake-2'
```

地形高度与港镇数据在打包时用 gzip 无损压缩，浏览器加载后按原格式解压。每次更新都重新生成完整资源包，核对沙盒内起飞、城镇和投递入口，并重新运行主站检查后发布。

![神器库中的花迹乘风卡片](images/petalwake-toolkit.png)

## 驾照通 · C2 科目一（2026-12-12）

从神器库的「本人项目」或 [驾照通](https://xiaoxiaoboluo.cn/DriveLicense/) 打开。发布内容来自 `E:\Codex Project\Drive License` 的 Vite 构建版本，部署到 `public/DriveLicense/`，由现有 Firefly Worker 提供。练习进度、错题和收藏由浏览器保存。

更新时在工程副本内执行 `npm ci` 和 `npm test`。网页版在 `src/ui.jsx` 中去掉三张 WebP 导入路径的 `?inline`，执行 `npm exec -- vite build`，发布 `dist/` 中的文件。三张插画由浏览器单独加载，独立的离线 `app.html` 留在原项目。

发行页面保留 `noindex`、`data-pagefind-ignore="all"` 和题库、Liquid Glass UI 及依赖的许可证。页脚保留「考试标准」，去掉 Liquid Glass UI 外链。仅在 `page === 'home'` 时用现有 `Button asChild`（内层为 `GlassButton`，沿用 `material="tinted"`）显示指向 `/` 的小号「返回 Firefly」。沿用 `jia-zhao-tong-c2-v1` 存储键，升级后检查旧进度、错题与收藏。

![驾照通首页和返回 Firefly 按钮](images/drive-license-firefly.webp)

![驾照通夜间模式](images/drive-license-night.webp)

## 知校 · 中国高校图鉴（2026-12-13）

从[神器库](https://xiaoxiaoboluo.cn/tools/)的「本人项目」进入[知校](https://xiaoxiaoboluo.cn/UniversityChoice/)。院校详情、榜单和收藏在同一入口下用 URL 片段切换。进入页和超宽窗口在右下角显示「返回 Firefly」。窗口两侧放不下按钮时，内页把它放在页尾右下角，给榜单操作和对比栏让出空间。

后续同步前，先在知校原项目中安装其锁文件对应的依赖并运行 `node --test`。随后在 Firefly 根目录运行

```powershell
node scripts/sync-university-choice.mjs 'E:\Codex Project\University Choice'
```

脚本使用知校自己的 Vite 配置和 Liquid Glass 组件，在构建时应用 Firefly 适配，发布到 `public/UniversityChoice/`。不改原工程和它的 `dist/`。若收藏逻辑、入口或校名索引有变，先核对脚本中的匹配位置。保留 `zhixiao-saved` 的已有值，包括清空后的 `[]`。首次访问按重庆师范大学、香港中文大学（香港本校）、华南农业大学的顺序初始化收藏。`zhixiao-compare` 保持独立。

进入页的 `entry-wallpapers/`、发现页的 `home-wallpapers/` 和校园实景 `campus/` 独立发布，保留原始 WebP、字体和许可文件。横屏进入页通过 `srcset` 在 1920 和 3840 像素宽的版本间选择。同步后检查资源差异、空收藏刷新、窄屏对比栏、横竖屏切换和返回链接，再按主站流程构建发布。

![知校横屏进入页](images/university-choice-entry.webp)

![知校手机收藏页](images/university-choice-saved.webp)
