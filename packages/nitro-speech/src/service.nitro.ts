import type { HybridObject } from "react-native-nitro-modules";

export interface IoiSpeech
	extends HybridObject<{ ios: "swift"; android: "kotlin" }> {
	start(): Promise<void>;
	stop(): Promise<string>;
	cancel(): Promise<void>;
}
