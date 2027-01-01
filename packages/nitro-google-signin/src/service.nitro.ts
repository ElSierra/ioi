import type { HybridObject } from "react-native-nitro-modules";
export interface NativeSignInResponse {
	type: string;
	idToken?: string;
	pictureUrl?: string;
	graphToken?: string;
	errorCode?: string;
	errorMessage?: string;
}
export interface IoiGoogle
	extends HybridObject<{ ios: "swift"; android: "kotlin" }> {
	signIn(): Promise<NativeSignInResponse>;
	signOut(): Promise<void>;
}
