import { NitroModules } from "react-native-nitro-modules";
import type { IoiMsal } from "./service.nitro";
export type { IoiMsal, NativeSignInResponse } from "./service.nitro";
let instance: IoiMsal | undefined;
function native() {
	instance ??= NitroModules.createHybridObject<IoiMsal>("IoiMsal");
	return instance;
}
export const signIn = () => native().signIn();
export const signOut = () => native().signOut();
