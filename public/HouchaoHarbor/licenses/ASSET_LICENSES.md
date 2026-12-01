# 候潮小馆 · 素材来源与授权

本项目所有运行素材均本地打包，不热链第三方游戏截图、图片或远程模型。最新逐文件SHA-256、尺寸与生成记录在public/assets/manifest.json。

## 视觉升级V2（2026-10-21）

本轮新增31个WebP正式资源：日/夜港口插画2张、人物头像11张、菜品图12张、港口修缮旧/新状态图6张。使用当前环境提供的内置image_gen工具生成；夜景由已生成日景作参考编辑。未调用外部API、付费账户或任何运行时AI接口。

- 原始生成母版：assets/source/visual-v2/ 下6个PNG（2景、1十人头像图集、1店主头像、1十二菜图集、1六状态修缮图集）。
- 完整提示、生成/编辑方式：assets/source/visual-v2/prompts.json。
- 后处理：scripts/prepare-visual-v2.py，仅机械裁切、缩放和WebP编码；菜图按真实留白分界裁切，保留完整碗盘并清除邻格残边，没有人工伪造文字。
- 运行时目录：public/assets/illustrations、portraits-v2、food-v2、repairs-v2。
- 作者标识：候潮小馆项目（AI辅助生成）。项目标记project-generated；这些素材由本项目制作并随游戏提供。未把第三方来源或AI素材宣称为CC0，不对AI辅助图像的独立著作权作保证。
- 人物脸、服装和港口均为虚构角色/场景；没有使用现实人物、现成IP、游戏截图、商标或名人形象作为图源。

游戏内13类角色×四方向52张SVG也全部重绘；独立可编辑母版scripts/generate-characters-v2.mjs。输出128×160，脚底锚点[64,152]，身体/腿层配合真实步行动作；人物侧面和背面单独绘制，非同一正面图片换色。

## 原创矢量与声音

此前版本中的地面、家具、食材、UI、收藏、备用头像/菜图、船只与15个WAV由scripts/generate-assets.mjs生成，属于本项目原创程序绘制/合成资源；没有第三方采样、旋律或图像。52个人物文件现以V2生成器为权威，旧生成器保留用于其他基础资源。

标记project-original，可随本游戏及其修改版使用、修改和再分发，无额外第三方署名或收费要求。音频为22,050Hz单声道16-bit PCM；环境/音乐循环各48秒，短提示有淡入和衰减。旧SVG保留为新WebP真实加载失败时的本地备选。

## Noto Sans SC中文字体

作者为Adobe/Google Noto contributors，实际版权与保留名称以许可证为准。官方母版来自[Google Fonts Noto Sans SC](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf)。许可证为SIL Open Font License1.1，原文保存在licenses/NotoSansSC-OFL.txt并随生产版public/licenses分发，来自[官方OFL](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/OFL.txt)。

母版assets/source/fonts/NotoSansSC.ttf，运行子集public/assets/fonts/harbor-sans.woff2，由scripts/subset-font.py按项目实际文本生成。子集不单独出售，随游戏保留OFL。系统字体回退不随游戏分发。

## 软件依赖许可

React、Vite、Lucide等以package-lock.json所锁定的实际包许可为准。110项依赖记录见licenses/dependencies.json，原始许可文本汇总随public/licenses/THIRD_PARTY_NOTICES.txt分发。场景绘制和原创矢量不依赖远程图标服务。

## 正确的资源重建顺序

需要重建全部基础资源时，先运行旧generate-assets.mjs，再运行generate-characters-v2.mjs，之后prepare-visual-v2.py、subset-font.py，最后refresh-visual-manifest.py。不要只运行旧生成器后直接交付，它会暂时恢复旧人物和旧清单。PNG母版已随项目保留，正常重建不需重新请求图像模型。

截至本轮，运行清单含243项：196 SVG、15 WAV、1 WOFF2、31 WebP。清单自身不列入资源避免自指哈希；favicon.svg作为站点图标随生产包另外分发。
