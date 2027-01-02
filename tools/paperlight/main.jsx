import {
	GlassActionButton,
	GlassButton,
	GlassButtonGroup,
	GlassSlideToConfirm,
	GlassTabs,
	GlassButtonGroupItem as Item,
	setGlassTempo,
} from "@glass";
import {
	GlassDialog,
	GlassDialogClose,
	GlassDialogContent,
	GlassDialogDescription,
	GlassDialogTitle,
} from "@glass/glass-dialog";
import { GlassToaster, toast } from "@glass/glass-toast";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { readDocument, readMarkdown } from "./documents.js";
import { centered, Editor } from "./Editor.jsx";
import { Icon } from "./Icons.jsx";
import {
	defaults,
	dimensions,
	filename,
	formats,
	HOME,
	headerDefaults,
	metadata,
} from "./layout.js";
import { Print, useWriting } from "./Print.jsx";
import { SizeControl } from "./SizeControl.jsx";
import sample from "./sample.md?raw";
import {
	photoPatch,
	preferredTemplate,
	templateModes,
	templateValues,
} from "./templates.js";
import { sizeFields } from "./typesetting.js";
import "./styles.css";

setGlassTempo("quick");
const star = "126612103_p0.png";
const favorites = [
	star,
	"微信图片_20260715041541_58_36.jpg",
	"85543107_p0.jpg",
	"124912861_p0.jpg",
	"wallpaper-32.webp",
	"d2.avif",
	"wallpaper-46.webp",
	"148672178_p0.jpg",
	"wallpaper-45.webp",
];
const modes = Object.entries(formats).map(([value, format]) => ({
	value,
	label: format.label,
	icon: <Icon name={value === "poster" ? "photo" : value} />,
}));
const today = new Intl.DateTimeFormat("sv-SE").format(new Date());
const blank = {
	title: "",
	summary: "",
	body: "",
	useMarkdown: true,
	assets: new Map(),
	author: "",
	category: "",
	headerNote: "",
	date: today,
	site: "",
	linkMode: "none",
	custom: "",
	note: "",
	avatar: "",
	file: "",
	authorLabel: "作者",
	scanLabel: "扫码访问",
};
const example = {
	...blank,
	...readMarkdown(sample.replaceAll("\r", ""), "2026年度自述"),
	category: "随笔",
	site: "Sky",
	linkMode: "custom",
	custom: `${HOME}posts/on-the-journey-2026/`,
};
const initial = {
	...example,
	...defaults,
	...headerDefaults,
	...centered,
	qr: true,
	articleQR: false,
	byline: true,
	mode: "poster",
	cover: null,
	customCover: "",
};
// Resolve a gallery choice made while the cover manifest was still in flight.
// An empty string explicitly turns the cover off, including on a slow network.
function resolveCover(layout, covers) {
	return {
		cover: layout.cover ?? covers[0]?.url ?? "",
		...photoPatch(layout.pendingPhoto, covers),
		pendingPhoto: undefined,
	};
}
const emptyLayout = {
	slices: [{ top: 0, height: 1 }],
	fit: 1,
	fill: 1,
	total: 1,
};

function Divider() {
	const [value, setValue] = useState(37);
	function resize(el, percent) {
		const next = Math.max(26, Math.min(56, Math.round(percent)));
		setValue(next);
		el.parentElement.style.setProperty("--split", `${next}%`);
	}
	function move(e) {
		const el = e.currentTarget;
		if (!el.hasPointerCapture(e.pointerId)) return;
		const box = el.parentElement.getBoundingClientRect();
		resize(el, (100 * (e.clientX - box.left - el.offsetWidth / 2)) / box.width);
	}
	return (
		<hr
			tabIndex={0}
			aria-label="调整编辑区宽度"
			aria-orientation="vertical"
			aria-valuemin={26}
			aria-valuemax={56}
			aria-valuenow={value}
			className="divider"
			title="拖动调整宽度，双击恢复"
			onPointerDown={(e) => {
				if (e.button === 0) e.currentTarget.setPointerCapture(e.pointerId);
			}}
			onPointerMove={move}
			onDoubleClick={(e) => resize(e.currentTarget, 37)}
			onKeyDown={(e) => {
				const next = {
					ArrowLeft: value - 2,
					ArrowRight: value + 2,
					Home: 26,
					End: 56,
					Enter: 37,
				}[e.key];
				if (next !== undefined) {
					e.preventDefault();
					resize(e.currentTarget, next);
				}
			}}
		/>
	);
}

function usePageSwipes(stage, enabled, count, setIndex) {
	useEffect(() => {
		if (!enabled) return;
		const area = stage.current;
		let start = null;
		function begin(event) {
			start =
				event.touches.length === 1 && area.scrollWidth <= area.clientWidth + 1
					? event.touches[0]
					: null;
		}
		function horizontalDistance(point) {
			if (!start || !point) return 0;
			const dx = point.clientX - start.clientX;
			return Math.abs(dx) > Math.abs(point.clientY - start.clientY) * 1.8
				? dx
				: 0;
		}
		function cancel() {
			start = null;
		}
		function move(event) {
			if (event.touches.length !== 1) {
				cancel();
				return;
			}
			// A native horizontal fling can consume the next tap on the zoom bar.
			// Claim only single-finger page turns. Leave scrolling and pinching native.
			if (event.cancelable && horizontalDistance(event.touches[0]))
				event.preventDefault();
		}
		function end(event) {
			const dx = horizontalDistance(event.changedTouches[0]);
			cancel();
			if (Math.abs(dx) > 55)
				setIndex((current) =>
					Math.min(count - 1, Math.max(0, current - Math.sign(dx))),
				);
		}
		area.addEventListener("touchstart", begin, { passive: true });
		area.addEventListener("touchmove", move, { passive: false });
		area.addEventListener("touchend", end, { passive: true });
		area.addEventListener("touchcancel", cancel, { passive: true });
		return () => {
			area.removeEventListener("touchstart", begin);
			area.removeEventListener("touchmove", move);
			area.removeEventListener("touchend", end);
			area.removeEventListener("touchcancel", cancel);
		};
	}, [stage, enabled, count, setIndex]);
}

function App() {
	const [doc, setDoc] = useState(initial);
	const [pool, setPool] = useState({ covers: [], avatar: "" });
	const [dirty, setDirty] = useState(false);
	const [loading, setLoading] = useState(false);
	const [pending, setPending] = useState(null);
	const [drag, setDrag] = useState(false);
	const [pane, setPane] = useState("content");
	const [showPreview, setShowPreview] = useState(false);
	const [wide, setWide] = useState(false);
	const lastPage = useRef(0);
	const [layout, setLayout] = useState(emptyLayout);
	const [index, setIndex] = useState(0);
	const [zoom, setZoom] = useState(0);
	const [ready, setReady] = useState(false);
	const [progress, setProgress] = useState("");
	const job = useRef(null);
	const linkChoice = useRef({ linkMode: "none", custom: "" });
	const layouts = useRef(null);
	const frame = useRef(null);
	const stage = useRef(null);
	const { covers } = pool;
	const writing = useWriting(doc);
	const text = doc.mode === "text";
	const count = text ? 1 : layout.slices.length;
	const page = Math.min(index, count - 1);
	const { width, scale } = dimensions(doc);
	const height = formats[doc.mode].height || layout.slices[page].height;
	const multiple = count > 1;
	const badUrl = doc.linkMode === "custom" && !metadata(doc).link;
	const busy = !!progress;
	const canExport =
		!!(doc.title.trim() || doc.body.trim() || doc.summary.trim()) &&
		!badUrl &&
		(text || ready === true);
	const magnification = zoom === "width" ? layout.fill : zoom || layout.fit;
	const zoomAction = zoom ? "适应画布" : "适应宽度";
	usePageSwipes(
		stage,
		multiple && magnification <= layout.fill,
		count,
		setIndex,
	);
	useEffect(() => {
		setIndex((current) => Math.min(current, count - 1));
	}, [count]);
	const isExample = doc.title === example.title && doc.body === example.body;

	useEffect(() => {
		let active = true;
		async function load() {
			try {
				const response = await fetch("./covers.json");
				if (!response.ok) throw new Error();
				const { covers, avatar } = await response.json();
				const rank = (id) =>
					favorites.indexOf(id) < 0 ? favorites.length : favorites.indexOf(id);
				covers.sort((a, b) => rank(a.id) - rank(b.id));
				if (!active) return;
				setPool({ covers, avatar });
				for (const layout of Object.values(layouts.current ?? {}))
					Object.assign(layout, resolveCover(layout, covers));
				setDoc((old) => ({
					...old,
					...resolveCover(old, covers),
					avatar:
						old.body === example.body && !old.avatar ? avatar : old.avatar,
				}));
			} catch {
				if (active) toast.error("图库暂时不可用，仍可使用自选封面。");
			}
		}
		load();
		return () => {
			active = false;
			job.current?.abort();
		};
	}, []);

	useEffect(() => {
		const warn = (e) => {
			e.preventDefault();
			e.returnValue = true;
		};
		if (dirty) window.addEventListener("beforeunload", warn);
		return () => window.removeEventListener("beforeunload", warn);
	}, [dirty]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: Only reset the scroll for a different mode or page, never while typing.
	useLayoutEffect(() => {
		const area = stage.current;
		area.scrollTo(0, 0);
		const delta = page - lastPage.current;
		lastPage.current = page;
		if (!delta || matchMedia("(prefers-reduced-motion: reduce)").matches)
			return;
		const animation = area.firstElementChild.animate(
			[
				{ opacity: 0.48, translate: `${delta > 0 ? "14px" : "-14px"} 0` },
				{ opacity: 1, translate: "0 0" },
			],
			{ duration: 225, easing: "cubic-bezier(.22,.8,.25,1)" },
		);
		return () => animation.cancel();
	}, [doc.mode, page]);
	useEffect(() => {
		if (!wide) return;
		const restorePanes = (e) => {
			if (e.key === "Escape") {
				setWide(false);
				setZoom(0);
			}
		};
		window.addEventListener("keydown", restorePanes);
		return () => window.removeEventListener("keydown", restorePanes);
	}, [wide]);

	// Once a template is used, keep each format's edits separate for this session.
	// The values in these working copies, including local covers, never go to storage.
	function workingLayout(mode) {
		return {
			...templateValues(doc, mode),
			cover: doc.cover,
			pendingPhoto: doc.pendingPhoto,
		};
	}
	function separateLayouts() {
		if (!layouts.current) {
			layouts.current = Object.fromEntries(
				templateModes.map((mode) => [mode, workingLayout(mode)]),
			);
		}
	}
	function changeLayout(mode, template) {
		if (template) separateLayouts();
		const cache = layouts.current;
		if (cache && doc.mode !== "text") cache[doc.mode] = workingLayout(doc.mode);
		const values = { ...cache?.[mode], mode };
		if (template) {
			Object.assign(
				values,
				template.values,
				photoPatch(template.photo, covers),
			);
			if (!covers.length && template.photo !== null)
				values.pendingPhoto = template.photo;
		}
		return values;
	}
	function applyTemplate(template) {
		if (job.current) return;
		const change = changeLayout(template.mode, template);
		setDoc((old) => ({ ...old, ...change }));
		setIndex(0);
		setZoom(0);
		toast.success(`已套用「${template.name}」`);
	}
	function patch(values) {
		if (job.current) return;
		if ("linkMode" in values) linkChoice.current.linkMode = values.linkMode;
		if ("custom" in values)
			linkChoice.current = { linkMode: "custom", custom: values.custom };
		const next =
			"mode" in values ? { ...changeLayout(values.mode), ...values } : values;
		setDoc((old) => ({
			...old,
			...next,
			...("cover" in values ? { pendingPhoto: undefined } : {}),
		}));
		if ("mode" in values) {
			setIndex(0);
			setZoom(0);
		}
		if (
			[
				"title",
				"summary",
				"body",
				"author",
				"avatar",
				"site",
				"custom",
				"note",
				"customCover",
				"date",
				"category",
				"headerNote",
				"authorLabel",
				"scanLabel",
			].some((key) => key in values)
		)
			setDirty(true);
	}
	function shuffle() {
		const at = covers.findIndex((item) => item.url === doc.cover);
		const next =
			(at +
				1 +
				Math.floor(Math.random() * (covers.length - (at === -1 ? 0 : 1)))) %
			covers.length;
		patch({ cover: covers[next].url, ...centered });
		return next;
	}
	function replace(next) {
		const { kind, data } = next;
		const preferred = kind === "import" ? preferredTemplate() : null;
		const mode =
			preferred?.mode ??
			(kind === "import" && doc.mode === "poster" && !layouts.current
				? "long"
				: doc.mode);
		const changes = changeLayout(mode, preferred);
		setDoc((old) => ({
			...old,
			...blank,
			...data,
			...linkChoice.current,
			...(kind === "sample" ? { ...example, avatar: pool.avatar } : {}),
			...changes,
		}));
		setDirty(false);
		setPending(null);
		setWide(false);
		setIndex(0);
		setZoom(0);
		setPane("content");
		setShowPreview(false);
		if (kind === "import") {
			toast.success(
				preferred ? `已导入并套用「${preferred.name}」` : `已导入 ${data.file}`,
			);
			if (data.skipped)
				toast(`有 ${data.skipped} 张插图无法导入，请检查正文。`);
		}
	}
	function request(next) {
		if (busy || loading || pending) return;
		if (dirty) setPending(next);
		else replace(next);
	}
	async function loadFile(file) {
		if (busy || loading || pending) return;
		setLoading(true);
		try {
			const data = await readDocument(file);
			request({
				kind: "import",
				data: { ...data, file: file.name, date: data.date || today },
			});
		} catch (error) {
			toast.error(error.message || "无法读取，请检查文件。");
		} finally {
			setLoading(false);
		}
	}
	async function save(single = false) {
		if (!canExport || job.current) return;
		const controller = new AbortController();
		job.current = controller;
		try {
			setProgress("准备导出…");
			const { download, exportPages } = await import("./export.js");
			controller.signal.throwIfAborted();
			if (text)
				download(
					new Blob(["\uFEFF", writing.text], {
						type: "text/plain;charset=utf-8",
					}),
					`${filename(writing.title, doc.mode)}.txt`,
				);
			else {
				if (layout.total > 150000)
					throw new Error("篇幅过长，请拆分文档后再导出。");
				await exportPages({
					frame: frame.current,
					doc: { ...doc, title: writing.title },
					slices: layout.slices,
					current: single ? page : null,
					signal: controller.signal,
					progress: setProgress,
				});
			}
		} finally {
			job.current = null;
			setProgress("");
		}
	}
	function failed(error) {
		if (error.name === "AbortError") toast("已取消导出");
		else toast.error(error.message || "导出失败，请降低分辨率后再试。");
	}
	async function copy() {
		try {
			await navigator.clipboard.writeText(writing.text);
			toast.success("已复制全文");
		} catch {
			const range = document.createRange();
			range.selectNodeContents(stage.current.querySelector(".text-paper"));
			const selection = window.getSelection();
			selection.removeAllRanges();
			selection.addRange(range);
			toast("已选中文字，请手动复制。");
		}
	}

	return (
		<main
			className={`studio${showPreview ? " mobile-preview" : ""}`}
			onDragOver={(e) => {
				if (e.dataTransfer.types.includes("Files")) {
					e.preventDefault();
					setDrag(true);
				}
			}}
			onDragLeave={(e) => {
				if (!e.currentTarget.contains(e.relatedTarget)) setDrag(false);
			}}
			onDrop={(e) => {
				e.preventDefault();
				setDrag(false);
				if (e.dataTransfer.files.length === 1)
					loadFile(e.dataTransfer.files[0]);
				else toast.error("请每次拖入一份文稿。");
			}}
		>
			<div className="wall" aria-hidden="true">
				{covers.length > 0 && <img src={covers[0].url} alt="" />}
				<div />
			</div>
			<header className="topline">
				<div className="brand">
					<GlassButton asChild className="icon-button">
						<a
							href="/tools/#personal-tools"
							aria-label="返回神器库"
							title="返回神器库"
						>
							<Icon name="back" />
						</a>
					</GlassButton>
					<img alt="" src="./mark.svg" />
					<h1>拾页</h1>
					<span className="sub">文档分享图</span>
				</div>
				<div className="actions">
					<div className="local">
						<Icon name="shield" size={16} />
						仅在本机处理
					</div>
					<GlassButton
						className="fresh"
						icon={<Icon name="plus" />}
						iconPosition="start"
						onClick={() => request({ kind: "new" })}
						disabled={busy || loading}
					>
						新建
					</GlassButton>
					<GlassButton
						className="screen-toggle"
						size="sm"
						onClick={() => setShowPreview(!showPreview)}
					>
						{showPreview ? "编辑" : "预览"}
					</GlassButton>
					<GlassActionButton
						material="tinted"
						size="md"
						className="bg-[#c12e64] text-white save"
						icon={<Icon name="down" />}
						disabled={!canExport || loading}
						onAction={() => save()}
						pendingLabel="生成中"
						successLabel="已导出"
						errorLabel="重试"
						onActionError={failed}
						resetAfter={1600}
						resetKey={doc}
					>
						{text ? "导出 TXT" : multiple ? "导出 ZIP" : "导出 PNG"}
					</GlassActionButton>
				</div>
			</header>
			<div className={wide ? "work wide" : "work"}>
				<section className="left" aria-label="文档编辑器" inert={busy}>
					<Editor
						stats={writing.stats}
						header={writing.header}
						applyTemplate={applyTemplate}
						onTemplateSaved={separateLayouts}
						{...{
							doc,
							patch,
							covers,
							pane,
							setPane,
							shuffle,
							loadFile,
							loading,
						}}
					/>
				</section>
				<Divider />
				<section className="workspace" aria-label="作品预览">
					<div className="stage-tools">
						<GlassTabs
							aria-label="作品版式"
							size="lg"
							className="segments modes"
							options={modes}
							value={doc.mode}
							onValueChange={(mode) => patch({ mode })}
						/>
						<GlassButton
							className="icon-button expand"
							title={wide ? "恢复双栏 (Esc)" : "展开预览"}
							aria-label={wide ? "恢复双栏" : "展开预览"}
							onClick={() => {
								setWide(!wide);
								setZoom(!wide && !text ? "width" : 0);
							}}
						>
							<Icon name={wide ? "layout" : "full"} />
						</GlassButton>
					</div>
					<section
						className="stage"
						ref={stage}
						// biome-ignore lint/a11y/noNoninteractiveTabindex: This scroll area accepts keyboard scrolling and arrow-key pagination.
						tabIndex={0}
						aria-label="预览画布"
						onKeyDown={(e) => {
							if (e.key === "ArrowRight")
								setIndex(Math.min(page + 1, count - 1));
							if (e.key === "ArrowLeft") setIndex(Math.max(0, page - 1));
						}}
					>
						<div key={doc.mode} className="center">
							{text ? (
								<div className="text-paper">{writing.text}</div>
							) : (
								<Print
									{...{
										doc,
										writing,
										frame,
										layout,
										setLayout,
										page,
										zoom,
										stage,
										onReady: setReady,
									}}
								/>
							)}
						</div>
					</section>
					<div className="bottom">
						{badUrl || (!text && typeof ready === "string") ? (
							<GlassButton
								size="sm"
								onClick={() => {
									setPane(badUrl ? "info" : "cover");
									setWide(false);
									setShowPreview(false);
								}}
							>
								{badUrl ? "请在落款中填写有效网址" : ready}
							</GlassButton>
						) : text ? (
							<GlassButton onClick={copy} icon={<Icon name="copy" />}>
								复制全文
							</GlassButton>
						) : (
							<>
								<SizeControl
									key={doc.mode}
									quick
									label={doc.mode === "poster" ? "摘要字号" : "正文字号"}
									field={sizeFields(doc.mode).body}
									doc={doc}
									patch={patch}
								/>
								<div className="scale-bar" title="预览缩放，不影响导出字号">
									<GlassButtonGroup aria-label="预览缩放">
										<Item
											title="缩小"
											aria-label="缩小"
											disabled={magnification <= 0.25}
											onClick={() =>
												setZoom(Math.max(0.25, magnification - 0.15))
											}
										>
											<Icon name="minus" />
										</Item>
										<Item
											aria-label={zoomAction}
											title={zoomAction}
											onClick={() => setZoom(zoom ? 0 : "width")}
										>
											{`${Math.round(magnification * 100)}%`}
										</Item>
										<Item
											title="放大"
											aria-label="放大"
											disabled={magnification >= 2.5}
											onClick={() =>
												setZoom(Math.min(2.5, magnification + 0.15))
											}
										>
											<Icon name="plus" />
										</Item>
									</GlassButtonGroup>
								</div>
								<span className="pixels">
									<Icon name="photo" size={14} />
									{width * scale} × {height * scale} px
								</span>
								{multiple ? (
									<>
										<GlassButtonGroup aria-label="预览翻页">
											<Item
												aria-label="上一页"
												disabled={!page}
												onClick={() => setIndex(page - 1)}
											>
												<Icon name="back" />
											</Item>
											<span className="index" aria-live="polite">
												{page + 1} / {count}
											</span>
											<Item
												aria-label="下一页"
												disabled={page === count - 1}
												onClick={() => setIndex(page + 1)}
											>
												<Icon name="next" />
											</Item>
										</GlassButtonGroup>
										<GlassButton
											title="仅下载当前页"
											aria-label="仅下载当前页"
											className="icon-button"
											disabled={!canExport || busy}
											onClick={() => save(true).catch(failed)}
										>
											<Icon name="down" />
										</GlassButton>
									</>
								) : (
									<GlassButton
										icon={<Icon name="dice" />}
										iconPosition="start"
										disabled={covers.length < 2}
										onClick={shuffle}
									>
										换张封面
									</GlassButton>
								)}
							</>
						)}
					</div>
				</section>
			</div>
			<div className="mobile-options">
				<GlassButton
					size="sm"
					onClick={() => request({ kind: "new" })}
					disabled={busy}
				>
					新建文稿
				</GlassButton>
				<span>
					<Icon name="shield" size={15} />
					仅在本机处理
				</span>
			</div>
			{!isExample && !doc.title && !doc.body && !doc.summary && (
				<GlassButton
					className="sample"
					size="sm"
					onClick={() => request({ kind: "sample" })}
				>
					载入示例
				</GlassButton>
			)}
			{drag && (
				<div className="drag-target" role="status">
					<Icon name="upload" size={48} />
					松开以导入文稿
				</div>
			)}
			{busy && (
				<div className="busy">
					<span role="status">{progress}</span>
					<GlassButton size="sm" onClick={() => job.current?.abort()}>
						取消
					</GlassButton>
				</div>
			)}
			<GlassDialog
				open={!!pending}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
			>
				<GlassDialogContent className="confirm">
					<GlassDialogTitle>替换当前文稿？</GlassDialogTitle>
					<GlassDialogDescription>
						未导出的修改会丢失。
						{pending?.kind === "import"
							? `将导入「${pending.data.file}」。`
							: "新文稿会保留封面和排版。"}
					</GlassDialogDescription>
					<GlassSlideToConfirm
						onConfirm={() => replace(pending)}
						hint={false}
						successLabel="已替换"
						fillClassName="bg-[#c12e64] text-white"
					>
						滑动确认替换
					</GlassSlideToConfirm>
					<GlassDialogClose>继续编辑</GlassDialogClose>
				</GlassDialogContent>
			</GlassDialog>
			<GlassToaster
				title="通知"
				side="bottom"
				align="center"
				labels={{ less: "收起", clear: "清空" }}
				gather={false}
			/>
		</main>
	);
}
createRoot(document.getElementById("app")).render(<App />);
