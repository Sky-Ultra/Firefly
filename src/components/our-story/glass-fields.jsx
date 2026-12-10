import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { GlassSelect } from "../../../our-story/liquid-glass/glass-select";

const fieldSelector = ":is(.story-workspace, .story-ledger) select";
const surfaces = new Map();
const forced = matchMedia("(forced-colors: active)");

function read(select) {
	const label =
		select.getAttribute("aria-label") ||
		[...select.labels]
			.map((node) =>
				[...node.childNodes]
					.filter(
						(child) =>
							child !== select && !child.matches?.(".story-field-glass"),
					)
					.map((child) => child.textContent.trim())
					.join(" ")
					.trim(),
			)
			.filter(Boolean)
			.join(" ");
	return {
		label,
		value: select.value || null,
		disabled: select.matches(":disabled"),
		placeholder:
			[...select.options].find((option) => option.value === "")?.label ||
			"请选择",
		options: [...select.options]
			.filter((option) => option.value !== "")
			.map((option) => ({
				value: option.value,
				label: option.label,
				disabled: option.matches(":disabled"),
			})),
	};
}

function update(select, entry, props) {
	const signature = JSON.stringify(props);
	if (signature === entry.signature) return;
	entry.signature = signature;
	flushSync(() =>
		entry.root.render(
			<GlassSelect
				{...props}
				className="story-glass-select"
				onValueChange={(value) => {
					if (select.matches(":disabled") || value === select.value) return;
					select.value = value ?? "";
					select.dispatchEvent(new Event("input", { bubbles: true }));
					select.dispatchEvent(new Event("change", { bubbles: true }));
					schedule();
				}}
			/>,
		),
	);
}

function reconcile() {
	for (const [select, entry] of surfaces) {
		if (
			!forced.matches &&
			select.isConnected &&
			select.nextSibling === entry.host
		)
			continue;
		entry.root.unmount();
		entry.host.remove();
		select.removeAttribute("data-story-select-source");
		surfaces.delete(select);
	}
	if (forced.matches) return;
	for (const select of document.querySelectorAll(fieldSelector)) {
		if (
			select.multiple ||
			select.required ||
			select.size > 1 ||
			select.hidden ||
			select.closest(".sc-markdown, .sc-prose, .story-field-glass")
		)
			continue;
		if (
			[...select.options].some(
				(option) =>
					!option.value && !option.disabled && select.options.length > 1,
			) &&
			!select.matches("[aria-label='插入内容块']")
		)
			continue;
		const props = read(select);
		if (!props.label || !props.options.length) continue;
		if (surfaces.has(select)) {
			update(select, surfaces.get(select), props);
			continue;
		}
		const host = document.createElement("span");
		host.className = "story-field-glass";
		select.after(host);
		const entry = { host, root: createRoot(host), signature: "" };
		surfaces.set(select, entry);
		update(select, entry, props);
		if (host.querySelector('[role="combobox"]'))
			select.dataset.storySelectSource = "";
	}
}

let pending = false;
function schedule() {
	if (pending) return;
	pending = true;
	queueMicrotask(() => {
		pending = false;
		reconcile();
	});
}

export function mountGlassFields() {
	forced.addEventListener("change", schedule);
	new MutationObserver((records) => {
		if (
			records.some(
				({ target }) =>
					!target.closest?.(".story-field-glass, .story-glass-options"),
			)
		)
			schedule();
	}).observe(document.body, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: ["disabled", "hidden", "label", "selected", "value"],
	});
	for (const event of ["input", "change", "reset", "focusin"]) {
		document.addEventListener(event, schedule);
	}
	schedule();
}
