import QRCode from "qrcode";
import {
	createElement,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { markdown, plain } from "./documents.js";
import { markerInk } from "./highlights.js";
import { Icon } from "./Icons.jsx";
import {
	bandsOf,
	bodyStats,
	dimensions,
	formats,
	headerItems,
	metadata,
	paginate,
} from "./layout.js";
import { phoneMargins, printVariables, sizeFields } from "./typesetting.js";
import "./print.css";

const tags = {
	paragraph: "p",
	strong: "strong",
	emphasis: "em",
	delete: "s",
	underline: "u",
	sup: "sup",
	sub: "sub",
	blockquote: "blockquote",
	listItem: "li",
	inlineCode: "code",
	tableCell: "td",
};

// No user document is inserted as HTML. Even linked images must resolve to
// a local asset supplied by the editor, never to a path in the uploaded file.
function render(node, assets, key = 0) {
	const { type, children = [], value } = node;
	const content = () => children.map((child, i) => render(child, assets, i));
	if (tags[type]) return createElement(tags[type], { key }, value ?? content());
	switch (type) {
		case "root":
			return content();
		case "highlight":
			return (
				<mark
					className="theme-highlight"
					key={key}
					style={{
						"--original-highlight": node.color,
						"--original-ink": markerInk(node.color),
					}}
				>
					{content()}
				</mark>
			);
		case "ink":
			return (
				<span className="run-ink" key={key} style={{ "--run-ink": node.color }}>
					{content()}
				</span>
			);
		case "heading":
			return createElement(`h${Math.min(node.depth, 6)}`, { key }, content());
		case "thematicBreak":
			return <hr key={key} />;
		case "break":
			return <br key={key} />;
		case "code":
			return (
				<pre key={key}>
					<code>{value}</code>
				</pre>
			);
		case "list":
			return node.ordered ? (
				<ol key={key} start={node.start}>
					{content()}
				</ol>
			) : (
				<ul key={key}>{content()}</ul>
			);
		case "table":
			return (
				<table key={key}>
					<tbody>{content()}</tbody>
				</table>
			);
		case "tableRow":
			return <tr key={key}>{content()}</tr>;
		case "link":
		case "linkReference":
			return (
				<span key={key} className="print-link">
					{content()}
				</span>
			);
		case "image":
		case "imageReference":
			return assets.has(node.url) ? (
				<img key={key} alt={node.alt || ""} src={assets.get(node.url)} />
			) : (
				<span key={key} className="omitted">
					〔{node.alt || "未导入的图片"}〕
				</span>
			);
		case "definition":
			return null;
		default:
			return value ?? content();
	}
}

// Abstracts keep emphasis but cannot contain block containers inside the
// clamped excerpt. Don't rasterize the whole book for a six-line preview.
function excerpt(node, assets, key = 0) {
	if (
		[
			"paragraph",
			"heading",
			"root",
			"blockquote",
			"list",
			"listItem",
			"table",
			"tableRow",
			"tableCell",
		].includes(node.type)
	) {
		return (
			<span key={key}>
				{node.children.map((child, i) => excerpt(child, assets, i))}
				{node.type !== "root" &&
					node.type !== "list" &&
					node.type !== "tableCell" &&
					"\n"}
			</span>
		);
	}
	if (["image", "imageReference", "code"].includes(node.type))
		return plain(node);
	return render(node, assets, key);
}

export function useWriting(doc) {
	const tree = useMemo(
		() => markdown(doc.body, doc.useMarkdown),
		[doc.body, doc.useMarkdown],
	);
	const heading = useMemo(
		() => markdown(doc.title, doc.useMarkdown),
		[doc.title, doc.useMarkdown],
	);
	const summary = useMemo(
		() => markdown(doc.summary, doc.useMarkdown),
		[doc.summary, doc.useMarkdown],
	);
	const body = useMemo(() => plain(tree).trim(), [tree]);
	const content = useMemo(
		() =>
			doc.mode === "long" || doc.mode === "phone"
				? render(tree, doc.assets)
				: null,
		[tree, doc.assets, doc.mode],
	);
	const short = useMemo(
		() =>
			excerpt(
				doc.summary.trim()
					? summary
					: { ...tree, children: tree.children.slice(0, 20) },
				doc.assets,
			),
		[tree, summary, doc.assets, doc.summary],
	);
	const stats = useMemo(() => bodyStats(tree, doc.pace), [tree, doc.pace]);
	const header = headerItems(doc, stats);
	const intro = header.map((item) => item.text).join(" · ");
	const { footer } = metadata(doc);
	const title = plain(heading).trim();
	const lead = [title, plain(summary)];
	lead.splice(
		{ first: 0, before: 0, after: 1, last: 2 }[doc.headerPosition],
		0,
		intro,
	);
	const text = [...lead, body, footer]
		.map((t) => t.trim())
		.filter(Boolean)
		.join("\n\n");
	return {
		text,
		header,
		stats,
		title,
		heading: excerpt(heading, doc.assets),
		short,
		body,
		content,
	};
}

function Cover({ doc, poster = false }) {
	const stamp = poster && doc.showHeader && doc.showDate && doc.date;
	if (!doc.cover && !stamp) return null;
	const date = stamp && doc.date.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
	return (
		<div className="print-cover">
			{doc.cover && (
				<img
					key={doc.cover}
					onLoad={(event) => event.currentTarget.classList.add("cover-loaded")}
					alt=""
					src={doc.cover}
					style={{
						objectPosition: `${doc.x}% ${doc.y}%`,
						transformOrigin: `${doc.x}% ${doc.y}%`,
						transform: `scale(${doc.crop / 100})`,
					}}
				/>
			)}
			{stamp &&
				(date ? (
					<div className="stamp">
						<strong>{date[3].padStart(2, "0")}</strong>
						<span>
							{date[1]} · {date[2].padStart(2, "0")}
						</span>
					</div>
				) : (
					<div className="stamp free-date">{doc.date}</div>
				))}
		</div>
	);
}

function Lead({ doc, writing, poster = false, children }) {
	const info = writing.header.length > 0 && (
		<div className="print-meta">
			{writing.header.map(({ key, text }) => (
				<span key={key} className={`meta-${key}`}>
					{key !== "category" && key !== "extra" && (
						<Icon name={key} size={14} />
					)}
					{text}
				</span>
			))}
		</div>
	);
	const cover = <Cover doc={doc} poster={poster} />;
	const summary = poster
		? (doc.summary.trim() || writing.body) && (
				<div className="poster-abstract">
					<p style={{ WebkitLineClamp: doc.lines }}>{writing.short}</p>
				</div>
			)
		: doc.summary && <div className="print-summary">{writing.short}</div>;
	return (
		<>
			{doc.headerPosition === "first" && info && (
				<div className="lead-meta">{info}</div>
			)}
			{doc.coverPosition === "first" && cover}
			<div className={poster ? "poster-copy" : "print-content"}>
				<div className="print-heading">
					{doc.headerPosition === "before" && info}
					{doc.title && <h1>{writing.heading}</h1>}
					{doc.headerPosition === "after" && info}
				</div>
				{doc.coverPosition === "title" && cover}
				{summary}
				{doc.headerPosition === "last" && info}
				{doc.coverPosition === "summary" && cover}
				{children}
			</div>
		</>
	);
}

function Poster({ doc, writing, meta, qr }) {
	const { author, link } = meta;
	return (
		<Lead doc={doc} writing={writing} poster>
			{(author || doc.site || doc.note || link) && (
				<footer>
					<div className="credit">
						{author && doc.avatar && (
							<img className="portrait" src={doc.avatar} alt="" />
						)}
						<div>
							{author && doc.authorLabel && <small>{doc.authorLabel}</small>}
							<strong>{author}</strong>
							{doc.note && <small>{doc.note}</small>}
						</div>
					</div>
					{(link || doc.site) && (
						<div className="destination">
							{link && qr && doc.scanLabel && <small>{doc.scanLabel}</small>}
							{doc.site && <strong>{doc.site}</strong>}
							{link && (
								<small className="address">
									{link.replace(/^https?:\/\//, "").replace(/\/$/, "")}
								</small>
							)}
						</div>
					)}
					{qr && <img className="qr" src={qr} alt="网址二维码" />}
				</footer>
			)}
		</Lead>
	);
}

function Article({ doc, writing, meta, qr }) {
	return (
		<Lead doc={doc} writing={writing}>
			<div className="prose-content">{writing.content}</div>
			{meta.footer && (
				<footer>
					<div>{meta.footer}</div>
					{qr && <img className="qr" alt="网址二维码" src={qr} />}
				</footer>
			)}
		</Lead>
	);
}

export function Print({
	doc,
	writing,
	frame,
	layout,
	setLayout,
	page,
	zoom,
	stage,
	onReady,
}) {
	const sheet = useRef(null);
	const [size, setSize] = useState({ width: 1, height: 1 });
	const meta = metadata(doc);
	const phone = doc.mode === "phone";
	const poster = doc.mode === "poster";
	const { width, scale } = dimensions(doc);
	const qrUrl = (poster ? doc.qr : doc.articleQR) ? meta.link : "";
	const [code, setCode] = useState(null);
	const qr = qrUrl && code?.link === qrUrl ? code.data : "";
	const slice = layout.slices[page] || { top: 0, height: 1 };
	const height = phone ? formats.phone.height : slice.height;
	const fontSize = doc[sizeFields(doc.mode).body];
	const margins = phoneMargins(doc);
	const fit = Math.min(
		size.width / width,
		phone || poster ? size.height / height : 1.55,
		1.9,
	);
	const fill = Math.min(size.width / width, 2.5);
	const ratio = zoom === "width" ? fill : zoom || fit;
	useLayoutEffect(() => {
		setLayout((previous) => ({ ...previous, fit, fill }));
	}, [fit, fill, setLayout]);
	useEffect(() => {
		const area = stage.current;
		const observer = new ResizeObserver(([{ contentRect }]) => {
			setSize({
				width: Math.max(contentRect.width - 20, 1),
				height: Math.max(contentRect.height - 26, 1),
			});
		});
		observer.observe(area);
		return () => observer.disconnect();
	}, [stage]);
	useEffect(() => {
		let active = true;
		if (qrUrl)
			QRCode.toDataURL(qrUrl, {
				width: 360,
				margin: 2,
				errorCorrectionLevel: "M",
			})
				.then((data) => {
					if (active) setCode({ link: qrUrl, data });
				})
				.catch(() => {
					if (active) setCode({ link: qrUrl, data: "" });
				});
		return () => {
			active = false;
		};
	}, [qrUrl]);

	useLayoutEffect(() => {
		const node = sheet.current;
		let active = true;
		let measuredHeight = 0;
		function measure() {
			const total = node.offsetHeight;
			if (!total || !node.offsetWidth || total === measuredHeight) return;
			measuredHeight = total;
			const mobile = matchMedia("(pointer:coarse)").matches;
			const slices = paginate(
				total,
				() => bandsOf(node),
				doc.mode,
				width,
				scale,
				mobile,
				phoneMargins(doc),
			);
			setLayout((previous) => ({ ...previous, slices, total }));
		}
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(node);
		onReady(false);
		if (!qrUrl || qr) {
			Promise.all(
				Array.from(node.querySelectorAll("img"), (img) => img.decode()),
			)
				.then(() => {
					if (active) {
						measure();
						onReady(true);
					}
				})
				.catch(() => {
					if (active) onReady("图片未能载入，请更换封面或插图。");
				});
		} else if (code?.link === qrUrl)
			onReady("网址太长，请缩短网址或关闭二维码。");
		return () => {
			active = false;
			observer.disconnect();
		};
	}, [doc, qrUrl, qr, code, width, scale, onReady, setLayout]);
	return (
		<div
			className="paper-space"
			style={{ width: width * ratio, height: height * ratio }}
		>
			<div
				className="paper-scaler"
				style={{ width, height, transform: `scale(${ratio})` }}
			>
				<div
					ref={frame}
					data-highlights={doc.highlights}
					className={`print-frame ${doc.mode} summary-${doc.summaryStyle} stamp-${doc.stampPosition} qr-${doc.qrPosition}`}
					data-page-align={doc.pageAlign}
					data-page-edge={doc.pageEdge}
					style={{
						width,
						height,
						...printVariables(doc),
						"--marker": doc.marker,
						backgroundColor: doc.paper,
						"--ink": doc.accent,
						"--leading": doc.lineSpacing / 100,
						"--marker-ink": markerInk(doc.marker),
						fontFamily:
							doc.fontFamily === "serif"
								? '"Songti SC","SimSun","Noto Serif CJK SC",serif'
								: doc.fontFamily === "kai"
									? '"Kaiti SC","KaiTi",cursive'
									: '"Roboto","PingFang SC","Microsoft YaHei",sans-serif',
					}}
				>
					<div
						className="print-clip"
						style={{
							height: slice.height,
							marginTop: phone ? margins.top : 0,
						}}
					>
						<article
							ref={sheet}
							className="print-sheet"
							style={{ fontSize, transform: `translateY(-${slice.top}px)` }}
						>
							{poster ? (
								<Poster doc={doc} writing={writing} meta={meta} qr={qr} />
							) : (
								<Article doc={doc} writing={writing} meta={meta} qr={qr} />
							)}
						</article>
					</div>
					{phone && doc.pageNumbers && layout.slices.length > 1 && (
						<div className="print-number">
							{page + 1} / {layout.slices.length}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
