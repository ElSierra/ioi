import type { HybridObject } from "react-native-nitro-modules";

export interface IoiWifi
	extends HybridObject<{ ios: "swift"; android: "kotlin" }> {
	join(ssid: string, passphrase: string | undefined): Promise<string>;
	remove(ssid: string): Promise<void>;
}
