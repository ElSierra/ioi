import { NitroModules } from "react-native-nitro-modules";
import type { IoiGoogle } from "./service.nitro";
export type { IoiGoogle, NativeSignInResponse } from "./service.nitro";
let instance: IoiGoogle | undefined;
function native() {
	instance ??= NitroModules.createHybridObject<IoiGoogle>("IoiGoogle");
	return instance;
}
export const signIn = () => native().signIn();
export const signOut = () => native().signOut();
