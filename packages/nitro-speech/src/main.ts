import { NitroModules } from "react-native-nitro-modules";
import type { IoiSpeech } from "./service.nitro";
export type { IoiSpeech } from "./service.nitro";
let instance: IoiSpeech | undefined;
function native() {
	instance ??= NitroModules.createHybridObject<IoiSpeech>("IoiSpeech");
	return instance;
}
export const start = () => native().start();
export const stop = () => native().stop();
export const cancel = () => native().cancel();
