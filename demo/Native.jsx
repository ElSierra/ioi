import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TextInput,
	PermissionsAndroid,
	AppState,
} from "react-native";
import * as Speech from "@ioi/nitro-speech";
import * as Wifi from "@ioi/wifi-join";
import * as Google from "@ioi/nitro-google-signin";
import * as Microsoft from "@ioi/nitro-msal";
import { Button, styles as s } from "./ui";

export function Auth({ slug }) {
	const google = slug === "nitro-google-signin";
	const [message, set] = useState("This sample has no OAuth client ID.");
	const [busy, wait] = useState(false);
	async function check() {
		wait(true);
		try {
			const result = await (google ? Google : Microsoft).signIn();
			set(
				result.type === "success"
					? "Signed in"
					: result.type === "cancelled"
						? "Cancelled"
						: "Setup required · " + result.errorCode,
			);
		} catch {
			set("Provider unavailable");
		} finally {
			wait(false);
		}
	}
	return (
		<View style={s.panel}>
			<Text style={s.title}>{google ? "Google" : "Microsoft"}</Text>
			<Text style={s.dim}>{message}</Text>
			<Button disabled={busy} label="Check sign-in" onPress={check} />
			<Text style={s.dim}>Register your app and rebuild to sign in.</Text>
		</View>
	);
}
export function Network() {
	const [ssid, change] = useState("");
	const [message, set] = useState("Open networks only in this demo.");
	const [saved, remember] = useState("");
	async function join() {
		try {
			const status = await Wifi.join(ssid.trim());
			set(status);
			if (["saved", "pending"].includes(status)) remember(ssid.trim());
		} catch {
			set("Enter a valid network name.");
		}
	}
	async function remove() {
		try {
			await Wifi.remove(saved);
			remember("");
			set("Suggestion withdrawn");
		} catch {
			set("Could not withdraw suggestion");
		}
	}
	return (
		<View style={s.panel}>
			<Text style={s.brand}>Network name</Text>
			<TextInput
				value={ssid}
				onChangeText={change}
				editable={!saved}
				autoCapitalize="none"
				accessibilityLabel="Network name"
				style={s.field}
				placeholder="SSID"
				placeholderTextColor="#8ca1ba"
			/>
			<Button
				label={saved ? "Withdraw suggestion" : "Suggest network"}
				onPress={saved ? remove : join}
			/>
			<Text style={s.dim}>{message}</Text>
		</View>
	);
}
export function Recorder() {
	const [message, set] = useState("Microphone permission required.");
	const [recording, mark] = useState(false);
	const [busy, wait] = useState(false);
	useEffect(() => {
		function discard() {
			Speech.cancel().catch(() => {});
		}
		const sub = AppState.addEventListener("change", (state) => {
			if (state !== "active" && recording) {
				discard();
				mark(false);
				set("Discarded");
			}
		});
		return () => {
			sub.remove();
			if (recording) discard();
		};
	}, [recording]);
	async function tap() {
		wait(true);
		try {
			if (recording) {
				await Speech.cancel();
				mark(false);
				set("Recording discarded");
				return;
			}
			const p = PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;
			if (!(await PermissionsAndroid.check(p))) {
				const ok = await PermissionsAndroid.request(p);
				set(ok === "granted" ? "Ready to record" : "Microphone access denied");
				return;
			}
			await Speech.start();
			mark(true);
			set("Recording locally…");
		} catch {
			set("Microphone unavailable");
		} finally {
			wait(false);
		}
	}
	return (
		<View style={s.panel}>
			<View
				style={{
					width: 76,
					height: 76,
					borderRadius: 38,
					backgroundColor: recording ? "#ff6375" : "#516585",
				}}
			/>
			<Text style={s.brand}>{message}</Text>
			<Button
				disabled={busy}
				label={recording ? "Stop and discard" : "Start recording"}
				onPress={tap}
			/>
			<Text style={s.dim}>No audio is uploaded or kept.</Text>
		</View>
	);
}
