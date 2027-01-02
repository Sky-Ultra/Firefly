import { GlassButton, GlassTabs } from "@glass";
import { Switch } from "@glass/controls/Switch";
import { GlassInput } from "@glass/glass-input";
import { toast } from "@glass/glass-toast";
import { useEffect, useState } from "react";
import { Icon } from "./Icons.jsx";
import { formats } from "./layout.js";
import {
	MAX_NAME,
	matchesTemplate,
	readTemplates,
	TEMPLATE_KEY,
	templateModes,
	templatePhoto,
	updateTemplates,
} from "./templates.js";
import { sizeFields } from "./typesetting.js";
import "./templates.css";

const groupNames = { poster: "海报", long: "长图", phone: "竖屏" };
const fonts = { sans: "黑体", serif: "宋体", kai: "楷体" };
const labels = {
	create: "保存模板",
	rename: "确认更名",
	replace: "确认更新",
	delete: "确认删除",
};

function Preview({ item, covers }) {
	const { values, mode, photo } = item;
	const image = photo && covers.find((c) => c.id === photo);
	const { body, inset } = sizeFields(mode);
	const position = { left: "flex-start", center: "center", right: "flex-end" }[
		values.titleAlign
	];
	return (
		<span
			className={`template-mini mini-${mode}`}
			aria-hidden="true"
			style={{
				"--mini-accent": values.accent,
				"--mini-paper": values.paper,
				"--mini-margin": `${(values[inset] / (formats[mode].width || values.width)) * 100}%`,
				"--mini-lines": `${Math.min(7, 2 + values[body] / 9)}px`,
			}}
		>
			{photo !== "" && (
				<span className={`mini-cover place-${values.coverPosition}`}>
					{image && (
						<img
							src={image.thumb}
							alt=""
							loading="lazy"
							style={{ objectPosition: `${values.x}% ${values.y}%` }}
						/>
					)}
				</span>
			)}
			<span className="mini-title" style={{ alignSelf: position }} />
			{values.showHeader && <span className="mini-details" />}
			<span className="mini-body" />
		</span>
	);
}

function summary(mode, values) {
	const { body, title } = sizeFields(mode);
	return `${fonts[values.fontFamily]} · ${mode === "poster" ? "摘要 " : "正文 "}${values[body]} · 标题 ${values[title]}`;
}

function TemplateForm({ type, item, doc, covers, library, onCancel, commit }) {
	const [name, setName] = useState(item?.name ?? "");
	const [prefer, setPrefer] = useState(false);
	const [keepPhoto, setKeepPhoto] = useState(item?.photo !== null);
	const [error, setError] = useState("");
	const naming = type === "create" || type === "rename";
	const saving = type === "create" || type === "replace";
	const photo = templatePhoto(doc, covers);
	const preferred = library.items.find((t) => t.id === library.preferred);
	function submit(event) {
		event.preventDefault();
		try {
			commit(
				{
					type,
					id: item?.id,
					name,
					doc,
					photo: keepPhoto ? photo : null,
					prefer,
				},
				{
					create: "模板已保存",
					replace: "模板已更新",
					delete: "已删除模板",
					rename: "模板已更名",
				}[type],
			);
		} catch (e) {
			setError(e.message);
		}
	}
	return (
		<form className="template-form" onSubmit={submit}>
			{naming && (
				<div className="field">
					<label className="caption" htmlFor="template-name">
						{type === "create"
							? `保存为${formats[doc.mode].label}模板`
							: "更改模板名称"}
					</label>
					<GlassInput
						id="template-name"
						aria-label="模板名称"
						className="w-full studio-input"
						value={name}
						onValueChange={(value) => {
							setName(value);
							setError("");
						}}
						clearLabel="清空模板名称"
						placeholder={
							doc.mode === "poster" ? "例如 周末书摘" : "例如 晚间大字版"
						}
						maxLength={MAX_NAME}
						autoComplete="off"
					/>
				</div>
			)}
			{type === "delete" && (
				<p>
					删除「{item.name}」？
					{library.preferred === item.id ? "导入首选也会取消。" : ""}
					当前文稿的排版会保留。
				</p>
			)}
			{type === "replace" && (
				<p>用当前排版更新「{item.name}」？原来的排版会被覆盖。</p>
			)}
			{saving && (
				<>
					<span className="hint">
						{summary(doc.mode, doc)} · 行距 {doc.lineSpacing}%
					</span>
					{photo ? (
						<div className="toggle">
							<Switch
								size="sm"
								label="记住这张图库封面"
								labelSide="left"
								checked={keepPhoto}
								onChange={setKeepPhoto}
								theme="light"
								color="#d04577"
							/>
						</div>
					) : (
						<p className="hint">
							{doc.cover === null && photo === null
								? "图库尚未加载，套用时保留当前封面。"
								: photo === null
									? "上传的图片不会保存，套用时保留当前封面。"
									: "模板会记住「无封面」。"}
						</p>
					)}
				</>
			)}
			{type === "create" && (
				<>
					<div className="toggle">
						<Switch
							size="sm"
							label="设为导入首选"
							labelSide="left"
							checked={prefer}
							onChange={setPrefer}
							theme="light"
							color="#d04577"
						/>
					</div>
					{prefer && (
						<p className="hint">
							{preferred ? `将替换「${preferred.name}」。` : ""}
							下次导入文稿时自动切换版式并套用。
						</p>
					)}
				</>
			)}
			{error && (
				<p className="hint error" role="alert">
					{error}
				</p>
			)}
			<div className="template-actions">
				<GlassButton type="button" size="sm" onClick={onCancel}>
					取消
				</GlassButton>
				<GlassButton
					type="submit"
					size="sm"
					material="tinted"
					className="bg-[#c12e64] text-white"
					disabled={naming && !name.trim()}
				>
					{labels[type]}
				</GlassButton>
			</div>
		</form>
	);
}

export function TemplateShelf({
	doc,
	covers,
	patch,
	applyTemplate,
	onTemplateSaved,
}) {
	const [library, setLibrary] = useState(() => readTemplates());
	const [panel, setPanel] = useState(null);
	const [selected, setSelected] = useState("");
	const { mode } = doc;
	const items = library.items.filter((t) => t.mode === mode);
	const preferred = library.items.find((t) => t.id === library.preferred);
	const matched = items.filter((t) => matchesTemplate(t, doc, covers));
	const current = matched.find((t) => t.id === selected) ?? matched[0];
	const close = () => setPanel(null);
	useEffect(() => {
		function sync(event) {
			if (event.key !== TEMPLATE_KEY && event.key !== null) return;
			setLibrary(readTemplates());
			setPanel(null);
		}
		window.addEventListener("storage", sync);
		return () => window.removeEventListener("storage", sync);
	}, []);
	function commit(action, message) {
		const updated = updateTemplates(action);
		setLibrary(updated);
		if (action.type === "create" || action.type === "replace") {
			onTemplateSaved();
			setSelected(action.id ?? updated.items[0].id);
		}
		close();
		toast.success(message);
	}
	function form(item) {
		return (
			<TemplateForm
				key={panel.type}
				type={panel.type}
				item={item}
				library={library}
				doc={doc}
				covers={covers}
				onCancel={close}
				commit={commit}
			/>
		);
	}
	return (
		<div className="fields templates">
			<div className="template-heading">
				<h2>我的模板</h2>
				{mode !== "text" && panel?.type !== "create" && (
					<GlassButton
						size="sm"
						icon={<Icon name="plus" size={16} />}
						iconPosition="start"
						disabled={!!library.error}
						onClick={() => setPanel({ type: "create" })}
					>
						保存当前排版
					</GlassButton>
				)}
			</div>
			<GlassTabs
				aria-label="模板分组"
				className="segments template-groups"
				options={templateModes.map((key) => ({
					value: key,
					label: `${groupNames[key]} ${library.items.filter((t) => t.mode === key).length}`,
				}))}
				value={mode}
				onValueChange={(mode) => patch({ mode })}
			/>
			{library.error ? (
				<p role="alert" className="hint error">
					{library.error}
				</p>
			) : mode === "text" ? (
				<p className="hint">请选择海报、长图或竖屏，查看这一版式的模板。</p>
			) : (
				<>
					{panel?.type === "create" && form()}
					{preferred && (
						<p className="preferred-note">
							<Icon name="star" size={16} />
							<span>
								导入首选 · {groupNames[preferred.mode]}「{preferred.name}」
							</span>
						</p>
					)}
					{!items.length && !panel && (
						<div className="template-empty">
							<span className="empty-art" aria-hidden="true">
								<Icon name="layout" size={30} />
							</span>
							<strong>为{formats[mode].label}存一套排版</strong>
							<p>
								调好字号、配色、页首和留白后，点「保存当前排版」。换一篇文稿也能接着用。
							</p>
						</div>
					)}
					{items.map((item) => {
						const { id, name, values } = item;
						const active = current?.id === id;
						const expanded = panel?.id === id;
						const favorite = library.preferred === id;
						const show = (type) => setPanel({ type, id });
						return (
							<div className="template-card" key={id} data-active={active}>
								<div className="template-line">
									<Preview item={item} covers={covers} />
									<div className="template-description">
										<strong title={name}>
											{favorite && <Icon name="star" size={14} />}
											{name}
										</strong>
										<span>{summary(mode, values)}</span>
									</div>
									<GlassButton
										size="sm"
										className="template-apply"
										aria-label={`套用「${name}」`}
										aria-pressed={active}
										onClick={() => {
											applyTemplate(item);
											setSelected(id);
											close();
										}}
									>
										{active ? "已套用" : "套用"}
									</GlassButton>
									<GlassButton
										size="sm"
										className="template-more"
										aria-expanded={expanded}
										title="管理模板"
										aria-label={`管理「${name}」`}
										onClick={() => (expanded ? close() : show("manage"))}
									>
										<Icon name="more" />
									</GlassButton>
								</div>
								{expanded &&
									(panel.type === "manage" ? (
										<div className="template-tools">
											<GlassButton
												size="sm"
												onClick={() => {
													try {
														commit(
															{ type: "prefer", id },
															favorite
																? "已取消导入首选"
																: `下次导入将套用「${name}」`,
														);
													} catch (error) {
														toast.error(error.message);
													}
												}}
											>
												{favorite ? "取消首选" : "设为首选"}
											</GlassButton>
											<GlassButton size="sm" onClick={() => show("rename")}>
												更名
											</GlassButton>
											<GlassButton size="sm" onClick={() => show("replace")}>
												更新排版
											</GlassButton>
											<GlassButton
												size="sm"
												className="discard"
												onClick={() => show("delete")}
											>
												删除
											</GlassButton>
											<p className="hint">
												{favorite
													? "每次导入时都会自动套用这套模板。"
													: "设为首选后，下次导入自动套用。三种版式共用一个首选。"}{" "}
											</p>
										</div>
									) : (
										form(item)
									))}
							</div>
						);
					})}
				</>
			)}
			<p className="hint storage-note">
				<Icon name="shield" size={16} />
				<span>
					模板仅保存在此浏览器。文稿、署名、网址和上传的图片不会保存。清除网站数据会移除模板。
				</span>
			</p>
		</div>
	);
}
