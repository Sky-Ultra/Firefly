import katex from "katex";
import Prism from "prismjs/components/prism-core.js";
import "prismjs/components/prism-markup.js";
import "prismjs/components/prism-css.js";
import "prismjs/components/prism-clike.js";
import "prismjs/components/prism-javascript.js";
import "prismjs/components/prism-typescript.js";
import "prismjs/components/prism-json.js";
import "prismjs/components/prism-python.js";

// Only tokenize the selected record. Prism's document-wide highlighter uses HTML.
Prism.manual = true;
const languages = new Set([
	"html",
	"xml",
	"markup",
	"css",
	"js",
	"javascript",
	"ts",
	"typescript",
	"json",
	"py",
	"python",
]);

export function renderCode(value, language) {
	const pre = document.createElement("pre");
	const code = document.createElement("code");
	pre.append(code);
	const lang = language?.toLowerCase();
	if (!languages.has(lang)) {
		code.textContent = value;
		return pre;
	}
	function appendTokens(parent, tokens) {
		for (const token of Array.isArray(tokens) ? tokens : [tokens]) {
			if (typeof token === "string") {
				parent.append(document.createTextNode(token));
			} else {
				const span = document.createElement("span");
				span.className = "sc-token-" + token.type;
				appendTokens(span, token.content);
				parent.append(span);
			}
		}
	}
	appendTokens(code, Prism.tokenize(value, Prism.languages[lang]));
	return pre;
}

export function renderFormula(value, displayMode) {
	const view = document.createElement(displayMode ? "div" : "span");
	view.className = displayMode ? "sc-math-block" : "sc-math-inline";
	try {
		katex.render(value, view, {
			displayMode,
			output: "mathml",
			trust: false,
			maxExpand: 500,
			maxSize: 12,
			strict: "error",
		});
	} catch {
		view.textContent = value;
		view.classList.add("sc-math-error");
		view.title = "请检查公式语法";
	}
	return view;
}
