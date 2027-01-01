import { test, expect, mock } from "bun:test";
import { wifiQrText, parseWifiQr } from "../packages/wifi-qr";
import { updateStatus } from "../packages/update-gate/src/policy";
for (const network of [
	{ ssid: "Open" },
	{ ssid: "A;B:C,D", password: ';:🤗\\abc"', hidden: true },
])
	test("Wi-Fi round trip " + network.ssid, () =>
		expect(parseWifiQr(wifiQrText(network))).toEqual(network),
	);
test("invalid networks", () => {
	for (const input of [
		"",
		"WIFI:T:WPA;S:Open;;",
		"WIFI:T:nopass;S:A;S:B;;",
		"WIFI:T:WEP;S:test;;",
	])
		expect(() => parseWifiQr(input)).toThrow();
});
test("enforce numeric update boundaries", () => {
	expect(
		[1, 2, 3, 4].map((current) =>
			updateStatus({ current, minimum: 2, latest: 3 }),
		),
	).toEqual(["required", "optional", "current", "current"]);
	expect(() => updateStatus({ current: 1, minimum: 3, latest: 2 })).toThrow();
});
const create = mock((name: string) => ({
	signIn: async () => name,
	start: async () => name,
	join: async () => name,
}));
mock.module("react-native-nitro-modules", () => ({
	NitroModules: { createHybridObject: create },
}));
test("separate native services", async () => {
	const wifi = await import("../packages/wifi-join");
	await expect(wifi.join("x", "bad")).rejects.toThrow();
	expect(await wifi.join("guest")).toBe("IoiWifi");
	expect(await (await import("../packages/nitro-msal")).signIn()).toBe(
		"IoiMsal",
	);
	expect(await (await import("../packages/nitro-google-signin")).signIn()).toBe(
		"IoiGoogle",
	);
	expect(await (await import("../packages/nitro-speech")).start()).toBe(
		"IoiSpeech",
	);
});
