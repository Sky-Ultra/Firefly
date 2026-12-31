import { GlassButtonGroup, GlassButtonGroupItem as Item } from "@glass";
import { useState } from "react";
import { Icon } from "./Icons.jsx";
import { sizeLimits } from "./typesetting.js";

export function SizeControl({ label, field, doc, patch, quick = false }) {
	const [draft, setDraft] = useState(null);
	const [min, max] = sizeLimits[field];
	const value = doc[field];
	function update(number) {
		setDraft(null);
		const next = Math.min(max, Math.max(min, Math.round(number)));
		if (next !== value) patch({ [field]: next });
	}
	return (
		<div className={quick ? "size-control quick-size" : "size-control"}>
			<span className="size-caption" title={label}>
				{quick ? (doc.mode === "poster" ? "摘要" : "正文") : label}
			</span>
			<GlassButtonGroup aria-label={`${label}微调`}>
				<Item
					aria-label={`减小${label}`}
					disabled={value <= min}
					onClick={() => update(value - 1)}
				>
					<Icon name="minus" size={16} />
				</Item>
				<label className="size-value">
					<input
						aria-label={(quick ? "预览" : "") + label}
						type="text"
						inputMode="numeric"
						maxLength={3}
						value={draft ?? value}
						title={`${min}–${max} px`}
						onFocus={(e) => e.target.select()}
						onChange={(e) => setDraft(e.target.value.replace(/\D/g, ""))}
						onBlur={() => update(draft ? Number(draft) : value)}
						onKeyDown={(e) => {
							e.stopPropagation();
							if (e.key === "Enter") e.currentTarget.blur();
							if (e.key === "Escape") setDraft(null);
							if (e.key === "ArrowUp" || e.key === "ArrowDown") {
								e.preventDefault();
								update(Number(draft || value) + (e.key === "ArrowUp" ? 1 : -1));
							}
						}}
					/>
					<span aria-hidden="true">px</span>
				</label>
				<Item
					aria-label={`增大${label}`}
					disabled={value >= max}
					onClick={() => update(value + 1)}
				>
					<Icon name="plus" size={16} />
				</Item>
			</GlassButtonGroup>
		</div>
	);
}
