import { NitroModules } from "react-native-nitro-modules";
import type { IoiWifi } from "./service.nitro";
export type { IoiWifi } from "./service.nitro";
let instance: IoiWifi | undefined;
function native() {
	instance ??= NitroModules.createHybridObject<IoiWifi>("IoiWifi");
	return instance;
}
export async function join(ssid: string, passphrase?: string) {
	if (!ssid || ssid.includes("\0")) throw new Error("Invalid SSID");
	if (
		passphrase !== undefined &&
		(passphrase.length < 8 || passphrase.length > 63)
	)
		throw new Error("Expected an 8 to 63 character passphrase");
	return native().join(ssid, passphrase);
}
export const remove = (ssid: string) => native().remove(ssid);
