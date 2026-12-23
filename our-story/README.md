# 恋爱纪实维护说明

线上入口在主站恋爱计时卡片内。访客页面为 [/our-story/](https://xiaoxiaoboluo.cn/our-story/)，唯一管理账号通过[恋爱纪实后台](https://xiaoxiaoboluo.cn/our-story/admin/)登录。

## 维护位置

Windows 工作目录为 `D:\Website\Firefly`，此文件位于 `our-story\README.md`。原版 .NET 工程留存在 `E:\Codex Project\CC Our Story`。线上使用主站现有 Cloudflare Worker 和独立的 SQLite Durable Object，原版 MIT 许可随源码和前端分发。

| 维护内容 | 仓库内位置 |
| --- | --- |
| 业务入口、权限、存储、配额、测试 | `our-story/` |
| 页面和模块布局 | `src/pages/our-story/`、`src/components/our-story/` |
| 交互、样式、消息推送客户端 | `public/our-story/` |
| 恋爱计时入口、双方姓名、头像、开始时间 | `src/components/widget/RelationshipTimer.astro`、`src/config/relationshipConfig.ts` |
| 线上绑定及分发 | `wrangler.jsonc`、`worker/index.mjs` |

后台可管理图文回忆、公开与加锁状态、纪念日、留言审核、问答、周期记录、心愿和兑换。管理员可明确选择代哪一方录入。周期和双方答案仅供后台使用。头像、姓名、头像模糊效果与主站配置同步。

## 发布和数据

恋爱纪实的液态玻璃渲染使用 [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass/tree/bd3f6213581817b8f376e4183882c1b5e5683b1c) 的 MIT 引擎。`public/our-story/vendor/liquid-glass/` 保存原始许可和上游两个 TypeScript 渲染模块的 ES2022 编译版本。`liquid-glass.js` 将引擎接入既有控件，仅采样页面的装饰背景。`liquid-glass.css` 从主站保存的色相和深浅模式派生本页配色。浏览器没有 WebGL2 或启用了减少动态效果时，页面使用同配色的 CSS 样式。

首次打开时沿用主站配色，之后的明暗选择单独保存在 `our-story:theme`。主站侧栏和此页共用 `heart.js`，仅此页使用的祝福动效写在 `heart-motion.js`。封面画作和六幅栏目插画在 `public/our-story/art/`，日夜画面共用约 2.35∶1 的构图。更换封面时请在手机和平板上检查海面、灯塔和爱心的位置。标题使用设备楷体，缺失时使用附有 OFL 许可的马善政字体子集。修改固定标题或诗句后需要重新生成子集。

[桌面日景](../docs/images/our-story-seaside-day.webp) · [手机夜景](../docs/images/our-story-seaside-night.webp)（截图使用演示数据）

轻点两人之间的爱心，两颗小心会沿着虚线飞向头像。连续点按或长按时，猫咪上方会逐对出现小心和星光，第 20 下画出一颗更大的心。向外滑可以中止长按。只有服务器确认当天送满 99 颗才播放心形烟花。选中「减少动态效果」时保留数字和送达提示。调试动效请用本地模拟数据，避免消耗真实的祝福次数。

[连点时的日景](../docs/images/our-story-heart-trails-day.webp) · [长按时的夜景](../docs/images/our-story-heart-trails-night.webp)（截图使用演示数据）

采用仓库指定的 pnpm 9.14.4。由 `Sky-Ultra/Firefly` 的 master 分支发布到现有 `firefly` Worker。运行 `pnpm check`、`pnpm type-check`、`pnpm test:i18n`、`node --test our-story/*.test.mjs` 和 `pnpm build`。本地功能联调使用 Wrangler 的 local 模式和独立测试数据，线上资料存放在 Cloudflare。

空间 API 使用 `/api/story/*`，绑定 `OUR_STORY`，固定对象名 `shared-story-v1`。修改表结构时，在 `backend.mjs` 中升级 schema 版本并迁移旧数据。继承现有命名空间、对象名与迁移历史，对现有数据做增量变更。主站加密文章使用独立的 `PRIVATE_ARTICLES` 存储及计数。

账号初始化需要本机所有者签名。首次部署可从仓库运行 `node our-story/provision.mjs https://xiaoxiaoboluo.cn`，交互式输入密码。使用 `--verify-only` 可验证已有账号及退出后的会话失效。已初始化的账号只能通过后台正常改密。签名私钥位于本机 `%LOCALAPPDATA%\FireflyMaintenance\OurStory\owner.pem`，也可用 `OUR_STORY_SIGNING_KEY` 指定本机文件。请将私钥随个人备份妥善保存，勿提交到仓库。后台密码和 SMTP 授权码均通过私密配置输入。

## 写回忆、相册和首页封面

「内容管理」里的新回忆可以切换 Markdown 源码、可视化编辑和预览，使用表格、任务清单、脚注或插入已上传的照片。富文本工具支持在光标处插入脚注、为表格扩行扩列、勾选任务，以及编辑带语言标记的代码块。Markdown 支持行内和独立 TeX 公式；JavaScript、TypeScript、HTML/XML、CSS、JSON、Python 代码块在预览和阅读时显示语法高亮。旧回忆沿用原来的正文格式，可在编辑时主动转换。每条回忆都有独立地址 `/our-story/#memories/记录编号`。打开加锁回忆仍需通过该回忆的验证。照片可点开全屏查看，支持键盘、触屏切换和缩放。

首页展示公开回忆的首张相册照片，以及仍可公开查看的心愿封面。管理员在心意商城上传、更换或移除封面。每个心愿也可通过 `/our-story/#shop/心愿编号` 直接打开。

## 请求与同步

访客共享爱心以 500 起步。双方各自的「想你」次数首次从 5,201,314 起计，管理员可选择为哪一方记录。初始值不计入每日活动、连续天数或可兑换余额。历史统计从旧库仍有记录的日期衔接，此后保留每日汇总。每日参与人次按天计，同一个人跨天参与会分别计入。服务器在一次事务内按批次 ID 去重、增加总数并更新当天统计。访客看到的数字来自同一个云端对象。连续点击即时播放动效，约 420 毫秒合并提交，每批最多 20 下。主页侧栏滚动可见时才取数，可复用半小时内的读数。恋爱纪实的可见爱心卡每 5 分钟更新，后台标签页及长时间闲置时暂停。手动刷新和正常提交均可直接获得服务器结果。同浏览器多个标签页共享已确认的总数。

每日准入预算按 UTC 零点（北京时间 08:00）重置。访客最多 38,000 次、管理员 1,900 次、登录与初始化 100 次，合计 40,000 次。两组写操作分别包含在前两项内，每天最多 2,100 和 400 批。Workers Free 的账户级动态请求额度是每天 100,000 次。这 40% 是本空间的准入上限，实际使用随访问量变化。当天的应用计数、预留范围、相册和数据库占用可在后台「通知与集成」查看。超预算请求仍会抵达 Cloudflare；完整账单口径请在 Cloudflare 的 Workers 和 Durable Objects 分析面板查看。

例如，100 位新访客各停留不到 5 分钟，仅打开空间首页看一次爱心和最近记录，其中 20 位各快速连点十下，大约产生 220 次动态请求。浏览其他栏目、分次点心、管理和通知会增加请求。静态页面与装饰由 Workers Static Assets 提供。

回忆、纪念日、正文插图和心愿封面支持 JPEG、PNG、WebP、GIF、AVIF 和 BMP。上传按十进制大小判断，1,500,000 字节及以内原样保存，大图由浏览器压缩后再上传。大 GIF 会逐帧压缩，保留帧时长、循环和透明度。在支持相应逐帧解码的浏览器，大张动态 WebP、APNG 和动态 AVIF 会转成动态 WebP。遇到不支持的编码，上传界面会提示改用 GIF。单个源文件最大 64 MiB，以限制手机处理大图的内存占用。每条回忆最多 9 张照片，回忆照片和心愿封面共用 80 MiB。新增日期提醒和通知仅在后台启用且有可用渠道时调度。浏览器推送需要本机订阅，邮件需要支持的 SMTP 服务及授权码。启用后按事件合并通知，日期检查最多每天一次。在「通知与集成」可设置最多 8 位 AI 氛围组成员，分别调整名字、头像标记、人设、参与概率和回复延时。管理员可手动选人试写，也可以启用自动参与，为一条公开且允许评论的回忆安排最多 3 位成员。自动生成的草稿先进入审核。模型只接收合资格回忆的文字摘录，不传照片、链接地址或加锁内容。手动和自动合计每天最多尝试 24 次，最多排队 24 条，成员默认使用现有 Workers AI 绑定。其推理按 neurons 计量。

## 给氛围组配置外部服务

进入「通知与集成 → 氛围组成员」，选中要编辑的角色，选择「自定义 API」，填写公网 HTTPS 基础地址、模型名和 API Key，并选择 Responses 或 Chat Completions 协议。基础地址应填写服务商给出的 API 前缀（例如带有 /v1 的地址）。保存后可用「邀请成员试写」审阅草稿。同一地址和协议下留空密钥可沿用原值；更换目标时需要重新输入。切回 Workers AI 或删除该角色会清除其自定义密钥配置。后台读取配置时只返回服务和模型，密钥以 AES-GCM 加密保存。也可用 Worker 密钥 STORY_AI_PROVIDERS 预设服务列表。

外部服务与 Workers AI 合用每天 24 次试写额度。每次最多发出一次外部模型请求，超时 15 秒；仅在试写或已有的自动任务到期时调用。按 24 次全部等待 15 秒估算，每日等待模型最多约 46.08 GB-s，约占 Durable Objects 免费时长的 0.36%。保存或查看配置复用现有后台请求。直接调用第三方模型由对应服务商计费，站点不会为失败请求自动切换到付费服务。

[Workers 免费限制](https://developers.cloudflare.com/workers/platform/limits/) · [Workers AI 免费额度](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [静态资源计费](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Durable Objects 免费额度](https://developers.cloudflare.com/durable-objects/platform/pricing/)
