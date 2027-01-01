import makeQrCode from "qrcode-generator";

// The package's ESM build omits stringToBytesFuncs and defaults to Latin-1.
// Encode UTF-8 explicitly so Metro and Bun produce the same QR payload.

const utf8 = (value: string) =>
	Array.from(value).flatMap((character) => {
		const point = character.codePointAt(0) ?? 0;
		if (point < 0x80) return [point];
		if (point < 0x800) return [0xc0 | (point >> 6), 0x80 | (point & 0x3f)];
		if (point < 0x10000)
			return [
				0xe0 | (point >> 12),
				0x80 | ((point >> 6) & 0x3f),
				0x80 | (point & 0x3f),
			];
		return [
			0xf0 | (point >> 18),
			0x80 | ((point >> 12) & 0x3f),
			0x80 | ((point >> 6) & 0x3f),
			0x80 | (point & 0x3f),
		];
	});

const quiet = 4;
const finder = 7;

/** Rounded rectangle, drawn clockwise. Radii run top-left, top-right, bottom-right, bottom-left. */
function roundedRect(x: number, y: number, size: number, radii: number[]) {
	const [tl, tr, br, bl] = radii;
	const arc = (r: number, dx: number, dy: number) =>
		r ? `a${r} ${r} 0 0 1 ${dx} ${dy}` : "";
	return (
		`M${x + tl} ${y}H${x + size - tr}${arc(tr, tr, tr)}V${y + size - br}${arc(br, -br, br)}` +
		`H${x + bl}${arc(bl, -bl, -bl)}V${y + tl}${arc(tl, tl, -tl)}Z`
	);
}

/**
 * The web apps' rounded QR (`tenant/src/lib/qr-shape.ts`) as an SVG image, with its centre left
 * clear for a logo. `logo` is the clear square's share of the width.
 */
export function qrSvg(
	value: string,
	colors: { ink: string; eye: string; paper: string },
	withLogo = true,
) {
	for (const color of Object.values(colors))
		if (!/^#(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(color))
			throw new Error("Expected a hex color");
	const qr = makeQrCode(0, "Q");
	const previous = makeQrCode.stringToBytes;
	try {
		makeQrCode.stringToBytes = utf8;
		qr.addData(value);
	} finally {
		makeQrCode.stringToBytes = previous;
	}
	qr.make();
	const count = qr.getModuleCount();
	const logoSpan = withLogo ? Math.floor((count * 0.18) / 2) * 2 + 1 : 1;
	const logoStart = (count - logoSpan) / 2;
	const inLogo = (at: number) => at >= logoStart && at < logoStart + logoSpan;
	const inFinder = (row: number, column: number) =>
		(row < finder && (column < finder || column >= count - finder)) ||
		(row >= count - finder && column < finder);
	const dark = (row: number, column: number) =>
		row >= 0 &&
		column >= 0 &&
		row < count &&
		column < count &&
		!inFinder(row, column) &&
		!(withLogo && inLogo(row) && inLogo(column)) &&
		qr.isDark(row, column);

	let cells = "";
	for (let row = 0; row < count; row++)
		for (let column = 0; column < count; column++) {
			if (!dark(row, column)) continue;
			const up = dark(row - 1, column);
			const down = dark(row + 1, column);
			const left = dark(row, column - 1);
			const right = dark(row, column + 1);
			const corner = (a: boolean, b: boolean) => (a || b ? 0 : 0.5);
			cells += roundedRect(column + quiet, row + quiet, 1, [
				corner(up, left),
				corner(up, right),
				corner(down, right),
				corner(down, left),
			]);
		}

	const far = quiet + count - finder;
	const eyes = [
		[quiet, quiet],
		[far, quiet],
		[quiet, far],
	]
		// Fill with the even-odd rule: the second square cuts the ring's hole.
		.map(
			([x, y]) =>
				roundedRect(x, y, 7, [2.2, 2.2, 2.2, 2.2]) +
				roundedRect(x + 1, y + 1, 5, [1.4, 1.4, 1.4, 1.4]) +
				roundedRect(x + 2, y + 2, 3, [1, 1, 1, 1]),
		)
		.join("");

	const size = count + quiet * 2;
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size * 16}" height="${size * 16}">` +
		`<rect width="${size}" height="${size}" fill="${colors.paper}"/>` +
		`<path fill="${colors.ink}" d="${cells}"/><path fill="${colors.eye}" fill-rule="evenodd" d="${eyes}"/></svg>`;
	return { svg, logo: (logoSpan - 1) / size };
}
