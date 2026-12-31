# 拾页 · 文档分享图

[神器库](/tools/#personal-tools)里的独立静态工具。页面在 `/Paperlight/`，开发服务器使用 `/Paperlight/index.html`。正文、插图和二维码只在当前标签页处理，关闭页面后不会保存草稿。

![编辑与海报预览](screenshots/studio.jpg)

「页首」可以选择栏目、作者、日期、总字数、预计阅读时长、段落数和短句，放在整页最上方、标题上方、标题下方或摘要下方。字数只统计正文，阅读速度默认每分钟 200 字。海报的日期印章可在封面上靠左、居中或靠右。高光默认使用主站浅色主题的粉色，支持在「排版」里保留原稿颜色或重新选色。

![自定义页首与长图](screenshots/header.jpg)

「排版」有紧凑、标准和大字三档。手机竖屏和自由长图的正文字号各自可调 10–40 px，海报摘要可调 10–32 px。标题、摘要、页首和落款都有独立字号。数字可以直接改，或用加减按钮一步调 1 px。点预览下方的百分比可以切换整页和适应宽度，缩放不改变导出尺寸。桌面可拖动分隔条，双击恢复。手机上可横滑翻页。

![手机竖屏与大字排版](screenshots/layout.jpg)

## 维护

在仓库根目录使用项目指定的 pnpm 9.14.4。首次安装依赖后，改动本目录源码时先执行独立打包，再构建站点。

```sh
pnpm install --frozen-lockfile
node tools/paperlight/build.mjs
pnpm exec tsx --test tests/paperlight.test.ts
pnpm build
pnpm preview
```

与源码一同提交 `public/Paperlight/` 下的成品。主站正常构建直接复制这些文件，无需运行拾页的打包器。主站的 Tailwind 扫描排除了这两处目录。

- `src/pages/Paperlight/covers.json.ts` 在构建时生成同源静态图单，使用主站图库、缩略图和示例头像。页面不读取文章、主题设置或分享脚本。图单不可用时仍可上传本机图片。
- `main.jsx` 和 `Editor.jsx` 管理编辑状态与控件。`documents.js` 和 `highlights.js` 负责文档解析、Word 样式继承和安全的行内标记。预览在 `Print.jsx` 中渲染白名单节点，不执行上传的 HTML，也不请求文档的外链图片。
- `layout.js` 测量行间空隙，`export.js` 用同一份 `print.css` 和静态画面逐页生成 PNG。超长图按画布容量拆分，多页可下载 ZIP 或单独保存当前页。
- [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs/slide-to-confirm) 的 [组件注册表](https://liquidglass.onemorethink.dev/r/liquid-glass.json) 以 gzip 快照放在 `vendor/`。构建时验证原始 JSON 的 SHA-256 后解包到 `node_modules/.paperlight-kit/`。更新时同步校验值及 `static/LICENSE-Liquid-Glass.txt`。运行时不连接组件站。

## 导入与验证

支持 Markdown、TXT、DOCX 和 ODT。文档上限 24 MB，正文上限 12 万字符。旧版 DOC 请先另存为 DOCX。ODT 主要保留文本结构。Word 导入常用文字格式和内嵌图片，不保留分页、页眉、页脚或浮动对象的原位布局。

用一份同时有粗斜体、下划线、删除线、跨行高光、底纹、表格和图片的 DOCX 试导出。在「排版」里切换主题、原稿和自选高光，再在「落款」里切换主站、自定义网址和隐藏。对照预览、长图、手机 ZIP 和纯文字，检查行间分页、最后一段、二维码和链接。手机宽度和关闭 WebGL 时也应能编辑和导出。
