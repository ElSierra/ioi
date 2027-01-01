const paths = {
	book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
	home: "M3 21V10l9-8 9 8v11h-6v-8H9v8z",
	search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
	layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
	phone: "M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2",
	code: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
	box: "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5",
	arrow: "M3 12h18m-7-7 7 7-7 7",
	next: "M9 6l6 6-6 6",
	menu: "M3 5h18M3 12h18M3 19h18",
	close: "M5 5l14 14M19 5 5 19",
	copy: "M9 9h12v12H9zM5 15H3V3h12v2",
	terminal: "M2 4h20v16H2zM6 9l3 3-3 3m6 0h5",
	theme: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 0v20a10 10 0 0 0 0-20",
	bolt: "M14 1 3 14h8l-1 9 11-13h-8z",
	external: "M10 5H4v15h15v-6M13 3h8v8m0-8L10 14",
	mic: "M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10a7 7 0 1 0 14 0m-7 7v5m-4 0h8",
	wifi: "M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.1",
	qr: "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15v3h3v3m3-6h.1M15 21h.1",
	update: "M4 11a8 8 0 1 1 1 5M4 5v6h6m2-3v8m-3-5 3-3 3 3",
};
export type Icon = keyof typeof paths;
export function icon(name: Icon) {
	return `<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="${name === "theme" || name === "bolt" ? "currentColor" : "none"}" fill-rule="evenodd" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
