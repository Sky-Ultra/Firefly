import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { GlassSelect } from "../../../our-story/liquid-glass/glass-select";

const fieldSelector = ":is(.story-workspace, .story-ledger) select";
const surfaces = new Map();
const forced = matchMedia("(forced-colors: active)");

function read(select) {
	// A blank value can be a real choice (e.g. a custom wish), not just a placeholder.
	const options = [...select.options];
	const placeholder = options.find(
		(option) => !option.value && option.disabled,
	);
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
		value:
			select.selectedIndex < 0 || select.selectedOptions[0] === placeholder
				? null
				: String(select.selectedIndex),
		disabled: select.matches(":disabled"),
		placeholder: placeholder?.label || "请选择",
		options: options
			.filter((option) => option !== placeholder)
			.map((option) => ({
				value: String(option.index),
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
				tempo="quick"
				className="story-glass-select"
				onValueChange={(value) => {
					if (
						value == null ||
						select.matches(":disabled") ||
						value === String(select.selectedIndex)
					)
						return;
					select.selectedIndex = Number(value);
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
