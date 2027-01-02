const paths = {
	star: "m12 3 2.9 5.9 6.6 1-4.8 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.8-4.6 6.6-1Z",
	more: "M5 12h.6M11.7 12h.6m6.1 0h.6",
	clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6.5V12l3.5 2",
	words: "M3 5.5h18M3 10h12M3 14.5h18M3 19h10",
	paragraphs: "M13 20V4h-3a5 5 0 0 0 0 10h3M13 4h7m-3 0v16",
	person: "M16 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 20a8 6 0 0 1 16 0",
	calendar:
		"M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18",
	back: "M14.5 5 7.5 12l7 7",
	next: "m9.5 5 7 7-7 7",
	up: "M12 17V3m-5 5 5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
	down: "M12 3v13m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
	file: "M6 21a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8l6 6v10a2 2 0 0 1-2 2H6Zm7-18v6h6M8 13h8m-8 4h5",
	upload:
		"M6.5 18H6a4.5 4.5 0 0 1-.7-9 6.6 6.6 0 0 1 12.8-1.5A5.3 5.3 0 0 1 18.5 18h-1M12 21V10m-4 4 4-4 4 4",
	photo:
		"M5 3.5h14Q21 3.5 21 6v12q0 2.5-2 2.5H5q-2 0-2-2.5V6q0-2.5 2-2.5ZM3 17l5-5 4 4 4-5 5 5M15 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
	layout: "M3 6q0-2 2-2h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2ZM3 10h18M10 10v10",
	pen: "m4 15-1 6 6-1L21 8a2.4 2.4 0 0 0 0-3l-2-2a2.4 2.4 0 0 0-3 0ZM14 5l5 5",
	long: "M5 5q0-2 2-2h10q2 0 2 2v14q0 2-2 2H7q-2 0-2-2ZM9 7h6m-6 5h6m-6 5h4",
	phone: "M6 4q0-2 2-2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2ZM11 18.5h2",
	text: "M4 8V5h16v3M12 5v15m-3 0h6",
	plus: "M5 12h14m-7-7v14",
	minus: "M5 12h14",
	copy: "M9 11q0-2 2-2h8q2 0 2 2v8q0 2-2 2h-8q-2 0-2-2ZM15 5V4q0-1-2-1H5Q3 3 3 5v8q0 2 2 2",
	shield: "M12 2c2 1.6 5 2.6 8 3v6q0 7-8 11-8-4-8-11V5q5-.9 8-3Zm-3 10 2 2 4-5",
	dice: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7.5 7.5h.6M16 7.5h.6M7.5 16.5h.6m7.9 0h.6M11.7 12h.6",
	reset: "M4 5v5h5M4 10a8.2 8.2 0 1 1 .5 6",
	remove: "M6 6l12 12M6 18 18 6",
	check: "m5 12 5 5L20 6",
	heading: "M5 4v16M15 4v16M5 12h10m4 2 2-1v7",
	bold: "M7 4h6a4 4 0 0 1 0 8H7zm0 8h7a4 4 0 0 1 0 8H7Z",
	italic: "M10 4h9M5 20h9M9 20l6-16",
	underline: "M6 3v8a6 6 0 1 0 12 0V3M4 21h16",
	strike: "M17 7c-.8-4-10-4-10 1 0 2 2 3 5 4 3 1 5 2 5 4 0 5-10 5-11 1M3 12h18",
	marker: "M4 20h15M5 15 16 4l4 4L9 19H5Zm2-2 4 4",
	quote:
		"M4 15c0-6 1-8 5-10M4 14q0-3 3-3h3v7H4ZM14 15c0-6 1-8 5-10m-5 9q0-3 3-3h3v7h-6Z",
	full: "M3 9V4h5M16 4h5v5M3 15v5h5m8 0h5v-5",
	eye: "M2 12q10-16 20 0-10 16-20 0Zm7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
};
export function Icon({ name, size = 18 }) {
	return (
		<svg
			width={size}
			height={size}
			aria-hidden="true"
			fill="none"
			viewBox="0 0 24 24"
			stroke="currentColor"
			strokeWidth={
				name === "more" ? 3 : name === "bold" || name === "dice" ? 2.5 : 1.85
			}
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={paths[name]} />
		</svg>
	);
}
