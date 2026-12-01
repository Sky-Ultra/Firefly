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

采用仓库指定的 pnpm 9.14.4。由 `Sky-Ultra/Firefly` 的 master 分支发布到现有 `firefly` Worker。运行 `pnpm check`、`pnpm type-check`、`pnpm test:i18n`、`node --test our-story/*.test.mjs` 和 `pnpm build`。本地功能联调使用 Wrangler 的 local 模式和独立测试数据，线上资料存放在 Cloudflare。

空间 API 使用 `/api/story/*`，绑定 `OUR_STORY`，固定对象名 `shared-story-v1`。修改表结构时，在 `backend.mjs` 中升级 schema 版本并迁移旧数据。继承现有命名空间、对象名与迁移历史，对现有数据做增量变更。主站加密文章使用独立的 `PRIVATE_ARTICLES` 存储及计数。

账号初始化需要本机所有者签名。首次部署可从仓库运行 `node our-story/provision.mjs https://xiaoxiaoboluo.cn`，交互式输入密码。使用 `--verify-only` 可验证已有账号及退出后的会话失效。已初始化的账号只能通过后台正常改密。签名私钥位于本机 `%LOCALAPPDATA%\FireflyMaintenance\OurStory\owner.pem`，也可用 `OUR_STORY_SIGNING_KEY` 指定本机文件。请将私钥随个人备份妥善保存，勿提交到仓库。后台密码和 SMTP 授权码均通过私密配置输入。

## 请求与同步

爱心以 500 起步。服务器在一次事务内按批次 ID 去重、增加总数并更新当天统计。访客看到的数字来自同一个云端对象。连续点击即时播放动效，约 420 毫秒合并提交，每批最多 20 下。主页侧栏滚动可见时才取数，可复用半小时内的读数。恋爱纪实的可见爱心卡每 5 分钟更新，后台标签页及长时间闲置时暂停。手动刷新和正常提交均可直接获得服务器结果。同浏览器多个标签页共享已确认的总数。

每日准入预算按 UTC 零点（北京时间 08:00）重置。访客 4,000 次、管理员 400 次、登录与初始化另留 100 次。写操作在前两项内另设 1,400 和 240 个批次。当天的应用计数、预留范围、相册和数据库占用可在后台「通知与集成」查看。超预算请求仍会抵达 Cloudflare；完整账单口径请在 Cloudflare 的 Workers 和 Durable Objects 分析面板查看。

例如，100 位新访客各停留不到 5 分钟，仅打开空间首页看一次爱心和最近记录，其中 20 位各快速连点十下，大约产生 220 次动态请求。浏览其他栏目、分次点心、管理和通知会增加请求。静态页面与装饰由 Workers Static Assets 提供。

相册单图最多 768 KiB，每条回忆最多 9 张，相册总量 80 MiB。新增日期提醒和通知仅在后台启用且有可用渠道时调度。浏览器推送需要本机订阅，邮件需要支持的 SMTP 服务及授权码。启用后按事件合并通知，日期检查最多每天一次。AI 留言只读取选定的公开可评论回忆，每日最多三次生成，自动草稿先进入审核。

[Workers 免费限制](https://developers.cloudflare.com/workers/platform/limits/) · [静态资源计费](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) · [Durable Objects 免费额度](https://developers.cloudflare.com/durable-objects/platform/pricing/)
