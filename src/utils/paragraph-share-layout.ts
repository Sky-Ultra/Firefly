import type { Passage } from "./paragraph-selection";

type Measure = (text: string) => number;
const word = new Intl.Segmenter(undefined, { granularity: "word" });
const grapheme = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/** Wrap the entire passage together. Never add a line break at a selection edge. */
export function passageLines(
	passage: Passage,
	width: number,
	measure: Measure,
): Passage[] {
	const { before, selected, after } = passage;
	const text = before + selected + after;
	const from = before.length;
	const to = from + selected.length;
	const rows: Passage[] = [];
	let start = 0;
	let line = "";
	function flush() {
		const a = Math.max(0, from - start);
		const b = Math.max(0, to - start);
		rows.push({
			before: line.slice(0, a),
			selected: line.slice(a, b),
			after: line.slice(b),
		});
		start += line.length;
		line = "";
	}
	function append(token: string) {
		// Hang a single closing punctuation mark slightly into the margin.
		if (
			line &&
			measure(line + token) > width &&
			(measure(line) > width ||
				!/^[。！？、；：，」』）”》…,.!?:;)]$/u.test(token))
		) {
			// Keep an opening quote or bracket with the words that follow it.
			const opening = line.match(/[「『（“《(]$/u)?.[0];
			if (opening && line.length > 1 && measure(opening + token) <= width) {
				line = line.slice(0, -1);
				flush();
				line = opening;
			} else {
				flush();
			}
		}
		if (!line && !token.trim()) start += token.length;
		else line += token;
	}
	for (const { segment } of word.segment(text)) {
		if (segment === "\n") {
			flush();
			start++;
		} else if (measure(segment) <= width) append(segment);
		else for (const piece of grapheme.segment(segment)) append(piece.segment);
	}
	if (line) flush();
	const first = rows.findIndex((row) => row.selected.trim());
	const last = rows.findLastIndex((row) => row.selected.trim());
	return first < 0 ? [] : rows.slice(Math.max(0, first - 1), last + 2);
}

/** Balance long selections so a final page never contains just the trailing context. */
export function passagePages(rows: Passage[], maxLines: number): Passage[][] {
	const count = Math.ceil(rows.length / maxLines);
	return Array.from({ length: count }, (_, page) =>
		rows.slice(
			Math.floor((rows.length * page) / count),
			Math.floor((rows.length * (page + 1)) / count),
		),
	);
}
