import {
	GlassButton,
	GlassButtonGroup,
	GlassButtonGroupItem,
	GlassCard,
	GlassLayer,
	GlassTabs,
} from "@glass";
import { RangeSlider } from "@glass/controls/RangeSlider";
import { Switch } from "@glass/controls/Switch";
import { GlassInput } from "@glass/glass-input";
import {
	GlassPopover,
	GlassPopoverClose,
	GlassPopoverContent,
	GlassPopoverTitle,
	GlassPopoverTrigger,
} from "@glass/glass-popover";
import { GlassSelect } from "@glass/glass-select";
import { toast } from "@glass/glass-toast";
import { useRef, useState } from "react";
import {
	formats as fileTypes,
	MAX_CHARS,
	pictures,
	readPicture,
} from "./documents.js";
import { markerInk } from "./highlights.js";
import { Icon } from "./Icons.jsx";
import {
	defaults,
	dimensions,
	formats,
	HOME,
	metadata,
	PINK,
} from "./layout.js";

import { SizeControl } from "./SizeControl.jsx";
import { TemplateShelf } from "./TemplateShelf.jsx";
import { quickStyle, sizeFields, sizeLimits } from "./typesetting.js";

const alignments = [
	["left", "居左"],
	["center", "居中"],
	["right", "居右"],
];

function More({ title, icon, children }) {
	const [open, setOpen] = useState(false);
	return (
		<div className="detail-group">
			<GlassButton
				aria-expanded={open}
				className="detail-title"
				onClick={() => setOpen(!open)}
			>
				<span className="detail-row">
					<Icon name={icon} />
					<span>{title}</span>
					<Icon name="next" size={16} />
				</span>
			</GlassButton>
			{open && <div className="fields detail-body">{children}</div>}
		</div>
	);
}
const panes = [
	{ value: "content", label: "内容" },
	{ value: "cover", label: "封面" },
	{ value: "layout", label: "排版" },
	{ value: "templates", label: "模板" },
	{ value: "header", label: "页首" },
	{ value: "info", label: "落款" },
];

function TextField({ label, field, doc, patch, hint, placeholder, max = 100 }) {
	return (
		<div className="field">
			<div className="caption">
				<label htmlFor={field}>{label}</label>
				{hint && <span>{hint}</span>}
			</div>
			<GlassInput
				className="w-full studio-input"
				id={field}
				clearLabel={`清空${label}`}
				value={doc[field]}
				maxLength={max}
				onValueChange={(value) => patch({ [field]: value })}
				placeholder={placeholder}
				autoComplete="off"
			/>
		</div>
	);
}

function Area({ name, label, doc, patch, placeholder, editor }) {
	return (
		<div data-glass-host="" className={`area ${name}`}>
			<GlassLayer surface="frosted" shadow={0.14} swell={false} />
			<textarea
				ref={editor}
				aria-label={label}
				id={name}
				value={doc[name]}
				spellCheck={false}
				maxLength={name === "body" ? MAX_CHARS : 3000}
				placeholder={placeholder}
				onChange={(e) => patch({ [name]: e.target.value })}
			/>
		</div>
	);
}

function Toggle({ label, field, doc, patch }) {
	return (
		<div className="toggle">
			<Switch
				label={label}
				labelSide="left"
				checked={doc[field]}
				onChange={(checked) => patch({ [field]: checked })}
				color="#d04577"
				theme="light"
				size="sm"
			/>
		</div>
	);
}

function Slide({ field, label, min, max, step = 1, doc, patch }) {
	return (
		<RangeSlider
			label={label}
			size="md"
			theme="light"
			color="#d04577"
			restFrost={0.8}
			min={min}
			max={max}
			step={step}
			value={doc[field]}
			onChange={(value) => patch({ [field]: value })}
		/>
	);
}

function Choice({ label, field, items, doc, patch }) {
	return (
		<div className="field">
			<span className="caption">{label}</span>
			<GlassTabs
				aria-label={label}
				className="segments"
				value={String(doc[field])}
				options={items.map(([value, label]) => ({
					value: String(value),
					label,
				}))}
				onValueChange={(value) =>
					patch({
						[field]: typeof doc[field] === "number" ? Number(value) : value,
					})
				}
			/>
		</div>
	);
}

export function PictureButton({ children, icon = "up", onSelect }) {
	const input = useRef(null);
	return (
		<>
			<input
				hidden
				ref={input}
				type="file"
				accept={pictures}
				onChange={async (e) => {
					const file = e.target.files[0];
					e.target.value = "";
					if (!file) return;
					try {
						onSelect(await readPicture(file));
					} catch (error) {
						toast.error(error.message);
					}
				}}
			/>
			<GlassButton
				icon={<Icon name={icon} />}
				size="sm"
				iconPosition="start"
				onClick={() => input.current.click()}
			>
				{children}
			</GlassButton>
		</>
	);
}

const colors = [
	["#ffe18c", "浅黄"],
	["#ffbec9", "樱粉"],
	["#b9eac6", "薄荷"],
	["#bddfff", "浅蓝"],
	["#dbc6fc", "淡紫"],
];

function Palette({ value, onPick }) {
	const picker = useRef(null);
	return (
		<div className="row palette">
			{colors.map(([color, label]) => (
				<GlassButton
					key={color}
					aria-label={`${label}高光`}
					aria-pressed={color === value}
					className="paint"
					size="sm"
					title={label}
					onClick={() => onPick(color)}
				>
					<span style={{ backgroundColor: color }}>
						{color === value && <Icon name="check" />}
					</span>
				</GlassButton>
			))}
			<input
				type="color"
				hidden
				ref={picker}
				value={value}
				onChange={(event) => onPick(event.target.value)}
			/>
			<GlassButton
				size="sm"
				className="paint"
				aria-label="更多高光颜色"
				title="更多颜色"
				onClick={() => picker.current.click()}
			>
				<span className="rainbow" />
			</GlassButton>
		</div>
	);
}

function Marker({ apply, doc }) {
	const [color, setColor] = useState(doc.marker);
	return (
		<GlassPopover tempo="quick">
			<GlassPopoverTrigger
				className="marker-trigger"
				aria-label="高光"
				title="为选中文字添加高光"
			>
				<Icon name="marker" />
				高光
			</GlassPopoverTrigger>
			<GlassPopoverContent over="edge" side="top" className="marker-popover">
				<GlassPopoverTitle>给选中的文字加高光</GlassPopoverTitle>
				<Palette value={color} onPick={setColor} />
				<GlassPopoverClose
					variant="solid"
					onClick={() =>
						apply(`<mark data-color="${color}">`, "</mark>", "高光文字", {
							highlights: "original",
							marker: color,
						})
					}
				>
					<span className="dot" style={{ backgroundColor: color }} />
					使用此颜色
				</GlassPopoverClose>
				<GlassPopoverClose
					onClick={() => apply("<mark>", "</mark>", "高光文字")}
				>
					使用排版高光
				</GlassPopoverClose>
			</GlassPopoverContent>
		</GlassPopover>
	);
}

function Content({ doc, patch, stats }) {
	const editor = useRef(null);
	function insert(opening, suffix = "", initial = "", extra = {}) {
		const el = editor.current;
		if (!el) return;
		const start = el.selectionStart;
		const end = el.selectionEnd;
		const selected = doc.body.slice(start, end) || initial;
		const before = doc.body.slice(0, start);
		const prefix =
			suffix === "" && before && !before.endsWith("\n")
				? `\n\n${opening}`
				: opening;
		const body = before + prefix + selected + suffix + doc.body.slice(end);
		if (body.length > MAX_CHARS) return toast.error("正文已达到长度上限。");
		patch({ body, ...extra });
		el.focus();
		requestAnimationFrame(() =>
			el.setSelectionRange(
				start + prefix.length,
				start + prefix.length + selected.length,
			),
		);
	}
	const poster = doc.mode === "poster";
	return (
		<div className="fields edit-copy">
			<TextField
				label="标题"
				field="title"
				doc={doc}
				patch={patch}
				max={240}
				placeholder="给这篇文字起个标题"
			/>
			<div className="field">
				<div className="caption">
					<label htmlFor="summary">摘要</label>
					<span>{poster ? "留空时摘取正文开头" : "选填"}</span>
				</div>
				<Area
					name="summary"
					label="摘要"
					doc={doc}
					patch={patch}
					placeholder="写一段引言…"
				/>
			</div>
			<div className="field body-field">
				<div className="caption">
					<label htmlFor="body">正文</label>
					<span className="count">
						{stats.words.toLocaleString("zh-CN")} 字
					</span>
					<Toggle
						label="Markdown"
						field="useMarkdown"
						doc={doc}
						patch={patch}
					/>
				</div>
				<Area
					name="body"
					label="正文"
					doc={doc}
					patch={patch}
					editor={editor}
					placeholder="粘贴或写下正文…"
				/>
			</div>
			<div className="editor-controls">
				{doc.useMarkdown && (
					<>
						<GlassButtonGroup
							aria-label="正文格式"
							size="sm"
							className="formatting"
						>
							{[
								["heading", "小标题", "## ", "", "标题"],
								["bold", "粗体", "**", "**", "粗体"],
								["italic", "斜体", "*", "*", "斜体"],
								["underline", "下划线", "<u>", "</u>", "下划线"],
								["strike", "删除线", "~~", "~~", "删除线"],
								["quote", "引用", "> ", "", "引用"],
							].map(([icon, label, ...args]) => (
								<GlassButtonGroupItem
									key={icon}
									aria-label={label}
									title={label}
									onClick={() => insert(...args)}
								>
									<Icon name={icon} />
								</GlassButtonGroupItem>
							))}
						</GlassButtonGroup>
						<Marker apply={insert} doc={doc} />
						<PictureButton
							icon="photo"
							onSelect={(url) => {
								const id = `local:insert-${doc.assets.size + 1}`;
								insert("![", `](${id})`, "插图", {
									assets: new Map(doc.assets).set(id, url),
								});
							}}
						>
							插图
						</PictureButton>
					</>
				)}
			</div>
			{poster ? (
				<p className="hint">
					海报显示标题和摘要。切换到长图或手机竖屏查看全文。
				</p>
			) : (
				doc.useMarkdown &&
				/\.docx$/i.test(doc.file) &&
				doc.body.includes("<mark") && (
					<p className="hint">
						已保留 Word 高光。在「排版」里可还原原稿配色或自选颜色。
					</p>
				)
			)}
		</div>
	);
}

export const centered = { x: 50, y: 50, crop: 100 };

function Covers({ doc, patch, covers, shuffle }) {
	const [start, setStart] = useState(() =>
		Math.max(
			0,
			Math.floor(covers.findIndex((i) => i.url === doc.cover) / 9) * 9,
		),
	);
	const selected = covers.findIndex((i) => i.url === doc.cover);
	const choose = (cover) => patch({ cover, ...centered });
	return (
		<div className="fields">
			<div className="row">
				<PictureButton
					onSelect={(url) =>
						patch({ cover: url, customCover: url, ...centered })
					}
				>
					上传封面
				</PictureButton>
				<GlassButton
					size="sm"
					icon={<Icon name="dice" />}
					iconPosition="start"
					disabled={covers.length < 2}
					onClick={() => {
						const index = shuffle();
						setStart(Math.floor(index / 9) * 9);
					}}
				>
					随机
				</GlassButton>
				<GlassButton
					size="sm"
					aria-pressed={!doc.cover}
					onClick={() => choose("")}
				>
					无封面
				</GlassButton>
			</div>
			{doc.customCover && (
				<GlassButton
					size="sm"
					onClick={() => choose(doc.customCover)}
					aria-pressed={doc.cover === doc.customCover}
				>
					<img src={doc.customCover} alt="" className="uploaded" />
					我的封面
				</GlassButton>
			)}
			{covers.length > 0 && (
				<div className="field">
					<div className="caption">
						<span>封面图库 · {covers.length}</span>
						<GlassButtonGroup aria-label="图库翻页" size="sm">
							<GlassButtonGroupItem
								aria-label="上一组"
								disabled={start === 0}
								onClick={() => setStart(start - 9)}
							>
								<Icon name="back" />
							</GlassButtonGroupItem>
							<span className="index">
								{start / 9 + 1} / {Math.ceil(covers.length / 9)}
							</span>
							<GlassButtonGroupItem
								aria-label="下一组"
								disabled={start + 9 >= covers.length}
								onClick={() => setStart(start + 9)}
							>
								<Icon name="next" />
							</GlassButtonGroupItem>
						</GlassButtonGroup>
					</div>
					<div className="gallery">
						{covers.slice(start, start + 9).map((item, index) => (
							<GlassButton
								key={item.id}
								className="swatch rounded-2xl"
								aria-pressed={selected === start + index}
								aria-label={`封面 ${start + index + 1}`}
								onClick={() => choose(item.url)}
							>
								<img alt="" src={item.thumb} />
								{selected === start + index && (
									<span className="tick">
										<Icon name="check" />
									</span>
								)}
							</GlassButton>
						))}
					</div>
				</div>
			)}
			{doc.cover && (
				<>
					<Choice
						label="封面位置"
						field="coverPosition"
						items={[
							["first", "页首"],
							["title", "标题下方"],
							["summary", "摘要下方"],
						]}
						doc={doc}
						patch={patch}
					/>
					<Choice
						label="封面比例"
						field="coverRatio"
						items={[
							["original", "默认"],
							["3 / 1", "3∶1"],
							["16 / 9", "16∶9"],
							["4 / 3", "4∶3"],
						]}
						doc={doc}
						patch={patch}
					/>
					<Slide
						label="缩放 (%)"
						field="crop"
						min={100}
						max={240}
						doc={doc}
						patch={patch}
					/>
					<Slide
						label="横向位置 (%)"
						field="x"
						min={0}
						max={100}
						doc={doc}
						patch={patch}
					/>
					<Slide
						label="纵向位置 (%)"
						field="y"
						min={0}
						max={100}
						doc={doc}
						patch={patch}
					/>
					<GlassButton size="sm" onClick={() => patch(centered)}>
						恢复居中
					</GlassButton>
				</>
			)}
		</div>
	);
}

function Spacing({ doc, patch }) {
	const props = { doc, patch };
	const phone = doc.mode === "phone";
	const poster = doc.mode === "poster";
	return (
		<More title={phone ? "页面留白与页码" : "页面留白"} icon="full">
			<Slide
				label="左右留白 (px)"
				field={sizeFields(doc.mode).inset}
				min={phone ? 10 : 12}
				max={phone ? 48 : poster ? 44 : 90}
				{...props}
			/>
			{phone ? (
				<>
					<Slide
						label="上方留白 (px)"
						field="phoneTop"
						min={12}
						max={80}
						{...props}
					/>
					<Slide
						label="下方留白 (px)"
						field="phoneBottom"
						min={12}
						max={80}
						{...props}
					/>
					<Toggle label="多页时显示页码" field="pageNumbers" {...props} />
					{doc.pageNumbers && (
						<>
							<Choice
								label="页码位置"
								field="pageEdge"
								items={[
									["top", "顶部"],
									["bottom", "底部"],
								]}
								{...props}
							/>
							<Choice
								label="页码对齐"
								field="pageAlign"
								items={alignments}
								{...props}
							/>
							<p className="hint">页码所在的一侧会至少预留 38 px。</p>
						</>
					)}
				</>
			) : (
				<Slide
					label="上下留白 (px)"
					field={poster ? "posterVertical" : "longVertical"}
					min={10}
					max={72}
					{...props}
				/>
			)}
		</More>
	);
}
function Layout({ doc, patch }) {
	const props = { doc, patch };
	const { body, title, summary } = sizeFields(doc.mode);
	const [min, max] = sizeLimits[body];
	const phone = doc.mode === "phone";
	const poster = doc.mode === "poster";
	const { width } = dimensions(doc);
	const modeChooser = (
		<div className="mobile-modes">
			<Choice
				label="作品版式"
				field="mode"
				items={Object.entries(formats).map(([key, entry]) => [
					key,
					entry.label,
				])}
				{...props}
			/>
		</div>
	);
	if (doc.mode === "text")
		return (
			<div className="fields">
				{modeChooser}
				<p className="hint">
					纯文字只保留文稿、页首信息和落款。选择一种图片版式即可调整字体、纸张和分辨率。
				</p>
				<GlassButton onClick={() => patch({ mode: "long" })}>
					排成自由长图
				</GlassButton>
			</div>
		);
	return (
		<div className="fields">
			{modeChooser}
			<div className="field type-picks">
				<div className="caption">
					<span>{formats[doc.mode].label}排版</span>
					<span>快速套用</span>
				</div>
				<div className="preset-row">
					{[
						["compact", "紧凑"],
						["balanced", "标准"],
						["large", "大字"],
					].map(([name, label]) => {
						const values = quickStyle(doc.mode, name);
						return (
							<GlassButton
								key={name}
								size="sm"
								aria-pressed={Object.entries(values).every(
									([key, value]) => doc[key] === value,
								)}
								onClick={() => patch(values)}
							>
								<span
									className="sample-aa"
									aria-hidden="true"
									style={{ fontSize: values[body] * 0.48 + 7 }}
								>
									Aa
								</span>
								{label}
							</GlassButton>
						);
					})}
				</div>
			</div>
			<div key={body} className="type-sizes">
				<SizeControl
					label={poster ? "摘要字号" : "正文字号"}
					field={body}
					{...props}
				/>
				<Slide
					label={`字号范围 · ${min}–${max} px`}
					min={min}
					max={max}
					field={body}
					{...props}
				/>
				<SizeControl label="标题字号" field={title} {...props} />
				{summary && <SizeControl label="摘要字号" field={summary} {...props} />}
			</div>
			<More
				key={doc.mode}
				title={poster ? "标题与摘要" : "标题、摘要与段落"}
				icon="text"
			>
				<Choice
					label="标题对齐"
					field="titleAlign"
					items={alignments}
					{...props}
				/>
				<Choice
					label="标题字重"
					field="titleWeight"
					items={[
						[500, "常规"],
						[700, "粗体"],
						[850, "特粗"],
					]}
					{...props}
				/>
				<Choice
					label="摘要样式"
					field="summaryStyle"
					items={[
						["bar", "竖线"],
						["box", "色块"],
						["plain", "纯文本"],
					]}
					{...props}
				/>
				<Choice
					label="摘要对齐"
					field="summaryAlign"
					items={alignments}
					{...props}
				/>
				{poster ? (
					<Slide
						label="摘要最多显示行数"
						field="lines"
						min={1}
						max={14}
						{...props}
					/>
				) : (
					<>
						<Choice
							label="正文对齐"
							field="bodyAlign"
							items={[...alignments, ["justify", "两端"]]}
							{...props}
						/>
						<Choice
							label="首行缩进"
							field="indent"
							items={[
								[0, "无"],
								[1, "一字"],
								[2, "两字"],
							]}
							{...props}
						/>
						<Slide
							label="字距（字号的 %）"
							field="tracking"
							min={0}
							max={15}
							{...props}
						/>
						<Slide
							label="段距 (%)"
							field="paragraphSpacing"
							min={35}
							max={200}
							step={5}
							{...props}
						/>
					</>
				)}
				<Slide
					label="行距 (%)"
					field="lineSpacing"
					min={85}
					max={155}
					step={5}
					{...props}
				/>
			</More>
			<Spacing key={`${doc.mode}-spacing`} {...props} />
			{doc.mode === "long" && (
				<Choice
					label="排版宽度"
					field="width"
					items={[
						[480, "窄 · 480"],
						[600, "标准 · 600"],
						[760, "宽 · 760"],
					]}
					doc={doc}
					patch={patch}
				/>
			)}
			{phone && (
				<p className="hint">9∶19.5 竖屏，按段落和行间的空隙自动分页。</p>
			)}
			<GlassSelect
				className="w-full"
				label="导出分辨率"
				value={String(doc.quality)}
				onValueChange={(value) =>
					value !== null && patch({ quality: Number(value) })
				}
				options={formats[doc.mode].scales.map((scale, i) => ({
					value: String(i),
					label: `${["标准", "高清", "极限"][i]} · ${scale}×（${width * scale}${phone ? ` × ${780 * scale}` : " 宽"} px）`,
				}))}
			/>
			<Choice
				label="字体"
				field="fontFamily"
				items={[
					["sans", "黑体"],
					["serif", "宋体"],
					["kai", "楷体"],
				]}
				doc={doc}
				patch={patch}
			/>
			<Choice
				label="高光颜色"
				field="highlights"
				items={[
					["theme", "跟随主题"],
					["original", "原稿配色"],
					["custom", "自选颜色"],
				]}
				doc={doc}
				patch={patch}
			/>
			{doc.highlights === "theme" && (
				<p className="hint highlighter-note">
					<mark
						style={{
							backgroundColor: `color-mix(in srgb,${doc.accent} 23%,white)`,
						}}
					>
						高光预览
					</mark>
					{doc.accent === PINK ? "主站粉色" : "跟随强调色"} · 可在下方更换强调色
				</p>
			)}
			{doc.highlights === "custom" && (
				<div className="field">
					<Palette value={doc.marker} onPick={(marker) => patch({ marker })} />
					<p className="hint">
						<mark
							style={{
								backgroundColor: doc.marker,
								color: markerInk(doc.marker),
							}}
						>
							高光预览
						</mark>
						　{doc.marker.toUpperCase()} · 应用到全部高光
					</p>
				</div>
			)}
			<Choice
				label="纸张"
				field="paper"
				items={[
					["#ffffff", "雪白"],
					["#fff9ec", "暖米"],
					["#eff6ff", "雾蓝"],
				]}
				doc={doc}
				patch={patch}
			/>
			<Choice
				label="强调色"
				field="accent"
				items={[
					[PINK, "樱粉"],
					["#4280d6", "晴蓝"],
					["#338375", "松绿"],
					["#ba5877", "莓红"],
					["#916746", "咖啡"],
				]}
				doc={doc}
				patch={patch}
			/>
			<GlassButton
				size="sm"
				icon={<Icon name="reset" />}
				onClick={() => patch({ ...defaults, headerPosition: "before" })}
			>
				恢复推荐排版
			</GlassButton>
		</div>
	);
}

function PageHeader({ doc, patch, stats, header }) {
	const props = { doc, patch };
	return (
		<div className="fields header-settings">
			<Toggle label="显示页首信息" field="showHeader" {...props} />
			{doc.showHeader ? (
				<>
					<div className="header-sample" style={{ "--accent": doc.accent }}>
						{header.length
							? header.map(({ key, text }) => (
									<span key={key}>
										{key !== "category" && key !== "extra" && (
											<Icon name={key} size={15} />
										)}
										{text}
									</span>
								))
							: "选择下方项目，或填写栏目和短句"}
					</div>
					<Choice
						field="headerPosition"
						label="显示位置"
						items={[
							["first", "最上方"],
							["before", "标题上方"],
							["after", "标题下方"],
							["last", "摘要下方"],
						]}
						{...props}
					/>
					{doc.mode !== "text" && (
						<>
							<Choice
								label="页首对齐"
								field="headerAlign"
								items={alignments}
								{...props}
							/>
							<SizeControl label="页首字号" field="metaSize" {...props} />
							{doc.mode === "poster" && doc.showDate && (
								<Choice
									label="日期印章"
									field="stampPosition"
									items={alignments}
									{...props}
								/>
							)}
						</>
					)}
					<div className="switch-list">
						<Toggle label="总字数" field="showWords" {...props} />
						<Toggle label="预计阅读时长" field="showMinutes" {...props} />
						<Toggle label="段落数" field="showParagraphs" {...props} />
						<Toggle label="作者" field="showAuthor" {...props} />
						<Toggle
							label={doc.mode === "poster" ? "封面日期" : "日期"}
							field="showDate"
							{...props}
						/>
					</div>
					{doc.showMinutes && (
						<div className="field">
							<Choice
								label="阅读速度（字 / 分钟）"
								field="pace"
								items={[
									[200, "200"],
									[300, "300"],
									[400, "400"],
								]}
								{...props}
							/>
							<p className="hint">
								按正文估算，共 {stats.words.toLocaleString("zh-CN")} 字，约{" "}
								{stats.minutes} 分钟。
							</p>
						</div>
					)}
					<div className="pair">
						<TextField
							field="category"
							label="栏目"
							placeholder="例如 生活随笔"
							max={24}
							{...props}
						/>
						{doc.showDate && (
							<TextField
								field="date"
								label="日期"
								placeholder="YYYY-MM-DD"
								max={30}
								{...props}
							/>
						)}
					</div>
					{doc.showAuthor && (
						<TextField
							label="作者"
							field="author"
							max={60}
							placeholder="与落款使用同一署名"
							{...props}
						/>
					)}
					<TextField
						field="headerNote"
						label="自定义短句"
						placeholder="例如 第 12 期 · 杭州"
						max={90}
						{...props}
					/>
				</>
			) : (
				<p className="hint">已隐藏栏目、日期和阅读信息。重新开启即可恢复。</p>
			)}
		</div>
	);
}

function Info({ doc, patch }) {
	const poster = doc.mode === "poster";
	const props = { doc, patch };
	return (
		<div className="fields">
			<Choice
				label="作品网址"
				field="linkMode"
				items={[
					["home", "主站网址"],
					["custom", "自定义"],
					["none", "不显示"],
				]}
				{...props}
			/>
			{doc.linkMode === "home" && <div className="hint">{HOME}</div>}
			{doc.linkMode === "custom" && (
				<>
					<TextField
						label="自定义网址"
						field="custom"
						max={500}
						placeholder="https://example.com/"
						{...props}
					/>
					{!metadata(doc).link && (
						<p role="alert" className="hint error">
							请输入有效的 HTTP 或 HTTPS 网址，或选择不显示。
						</p>
					)}
				</>
			)}
			{doc.linkMode !== "none" && doc.mode !== "text" && (
				<Toggle
					label="显示网址二维码"
					field={poster ? "qr" : "articleQR"}
					{...props}
				/>
			)}
			{doc.mode !== "text" && (
				<>
					{doc.linkMode !== "none" && (poster ? doc.qr : doc.articleQR) && (
						<>
							<Choice
								label="二维码位置"
								field="qrPosition"
								items={[
									["left", "左侧"],
									["right", "右侧"],
									["bottom", "下方"],
								]}
								{...props}
							/>
							<Slide
								label="二维码大小 (px)"
								field="qrSize"
								min={48}
								max={88}
								step={2}
								{...props}
							/>
						</>
					)}
					<Choice
						label="落款对齐"
						field="footerAlign"
						items={alignments}
						{...props}
					/>
					<SizeControl label="落款字号" field="footerSize" {...props} />
				</>
			)}
			<TextField label="站点名称" field="site" placeholder="选填" {...props} />
			<TextField
				label="附言"
				field="note"
				placeholder="例如 © 2026 我的名字"
				{...props}
			/>
			<Toggle label="在落款显示作者" field="byline" {...props} />
			{doc.byline && (
				<>
					<TextField
						label="作者"
						field="author"
						max={60}
						placeholder="你的名字"
						{...props}
					/>
					{poster && (
						<div className="row">
							<PictureButton onSelect={(avatar) => patch({ avatar })}>
								上传头像
							</PictureButton>
							{doc.avatar && (
								<GlassButton size="sm" onClick={() => patch({ avatar: "" })}>
									移除头像
								</GlassButton>
							)}
						</div>
					)}
				</>
			)}
			{poster && (
				<div className="pair">
					{doc.byline && (
						<TextField
							label="作者提示语"
							field="authorLabel"
							max={20}
							{...props}
						/>
					)}
					{doc.linkMode !== "none" && doc.qr && (
						<TextField
							label="扫码提示语"
							field="scanLabel"
							max={24}
							{...props}
						/>
					)}
				</div>
			)}
		</div>
	);
}

export function Editor({
	doc,
	applyTemplate,
	onTemplateSaved,
	stats,
	header,
	patch,
	covers,
	pane,
	setPane,
	shuffle,
	loadFile,
	loading,
}) {
	const input = useRef(null);
	const View = {
		content: Content,
		cover: Covers,
		layout: Layout,
		templates: TemplateShelf,
		header: PageHeader,
		info: Info,
	}[pane];
	return (
		<GlassCard
			surface="liquid"
			tint={0.64}
			blur={18}
			className="inspector rounded-[30px]"
		>
			<input
				ref={input}
				type="file"
				id="document-file"
				hidden
				accept={fileTypes}
				onChange={(e) => {
					const file = e.target.files[0];
					e.target.value = "";
					if (file) loadFile(file);
				}}
			/>
			<GlassButton
				className="importer rounded-[20px]"
				pull={false}
				disabled={loading}
				onClick={() => input.current.click()}
			>
				<span className="import-inner">
					<span className="cloud">
						<Icon name={doc.file ? "file" : "upload"} size={27} />
					</span>
					<span className="drop-copy">
						<strong>
							{loading ? "读取中…" : doc.file || "导入文档"}
							{!doc.file && !loading && <span> 或拖放到这里</span>}
						</strong>
						<small>
							{doc.file
								? `${stats.words.toLocaleString("zh-CN")} 字 · 约 ${stats.minutes} 分钟 · 点击更换`
								: "Markdown · Word · TXT · ODT"}
						</small>
					</span>
					<Icon name={doc.file ? "reset" : "plus"} size={19} />
				</span>
			</GlassButton>
			<GlassTabs
				aria-label="编辑选项"
				className="segments editor-tabs"
				options={panes}
				value={pane}
				onValueChange={setPane}
				size="lg"
			/>
			<div
				key={pane === "templates" ? pane + doc.mode : pane}
				className="inspector-scroll"
			>
				<View
					applyTemplate={applyTemplate}
					onTemplateSaved={onTemplateSaved}
					doc={doc}
					patch={patch}
					covers={covers}
					shuffle={shuffle}
					stats={stats}
					header={header}
				/>
			</div>
		</GlassCard>
	);
}
