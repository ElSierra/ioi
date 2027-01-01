import { test, expect } from "bun:test";
import { Resvg } from "@resvg/resvg-js";
import decode from "jsqr";
import { qrSvg } from "../packages/branded-qr/src/qr-svg";
const colors = { ink: "#0F172A", eye: "#2563EB", paper: "#FFFFFF" };
for (const data of [
	"A",
	"https://example.org/checkout?id=4242",
	"Làgós 🌍 東京",
]) {
	for (const logo of [true, false])
		test("decode " + data + " logo=" + logo, () => {
			const { svg } = qrSvg(data, colors, logo);
			const image = new Resvg(svg).render();
			const result = decode(
				new Uint8ClampedArray(image.pixels),
				image.width,
				image.height,
			);
			expect(result?.data).toBe(data);
		});
}
test("reject markup in colors", () =>
	expect(() => qrSvg("a", { ...colors, eye: '" />' })).toThrow());
