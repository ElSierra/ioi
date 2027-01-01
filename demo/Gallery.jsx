import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	Linking,
	Pressable,
	ScrollView,
	StatusBar,
	BackHandler,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { styles as s, Button } from "./ui";
import {
	Orb,
	Tabs,
	Loader,
	Blur,
	Refresh,
	Splash,
	Codes,
	Updates,
} from "./Visuals";
import { Network, Recorder, Auth } from "./Native";

const demos = [
	["voice-orb", "Voice Orb", "Change the energy of the shader.", Orb],
	[
		"folding-tabs",
		"Folding Tabs",
		"Switch tabs or fold the navigation bar.",
		Tabs,
	],
	["pulse-loader", "Pulse Loader", "Adjust the speed of the pulse.", Loader],
	["branded-qr", "Branded QR", "Scan to open the package guide.", Codes],
	[
		"animated-splash",
		"Animated Splash",
		"Replay the animated launch screen.",
		Splash,
	],
	[
		"progressive-blur",
		"Progressive Blur",
		"Move the gradient across the artwork.",
		Blur,
	],
	[
		"liquid-refresh",
		"Liquid Refresh",
		"Pull down on the list to refresh.",
		Refresh,
	],
	["wifi-qr", "Wi-Fi QR", "Encode and read a sample network.", Codes],
	[
		"update-gate",
		"Update Gate",
		"Try an optional or required update.",
		Updates,
	],
	[
		"nitro-speech",
		"Nitro Speech",
		"Try the microphone and discard the clip.",
		Recorder,
	],
	["wifi-join", "Wi-Fi Join", "Offer a network to Android.", Network],
	[
		"nitro-google-signin",
		"Google Sign-In",
		"Check the Google sign-in setup.",
		Auth,
	],
	[
		"nitro-msal",
		"Microsoft sign-in",
		"Check the Microsoft sign-in setup.",
		Auth,
	],
];
export default function Gallery() {
	const [page, go] = useState(-1);
	useEffect(() => {
		function open(url) {
			if (!url) return;
			const route = url.split("://")[1];
			go(demos.findIndex(([id]) => id === route));
		}
		Linking.getInitialURL().then(open);
		const listener = Linking.addEventListener("url", (e) => open(e.url));
		return () => listener.remove();
	}, []);
	useEffect(() => {
		const sub = BackHandler.addEventListener("hardwareBackPress", () => {
			if (page < 0) return false;
			go(-1);
			return true;
		});
		return () => sub.remove();
	}, [page]);
	const [slug, title, hint, Example] = demos[page] || [];
	return (
		<LinearGradient colors={["#142137", "#090d16", "#0c101a"]} style={s.root}>
			<StatusBar barStyle="light-content" />
			<View style={s.nav}>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel="All packages"
					onPress={() => go(-1)}
					style={s.row}
				>
					<Text style={s.logo}>ioi</Text>
					<Text style={s.brand}>
						{Example ? "‹   All packages" : "Gallery"}
					</Text>
				</Pressable>
				<Text style={s.dim}>
					{Example ? String(page + 1).padStart(2, "0") + "   /   13" : "v0.1.0"}
				</Text>
			</View>
			{Example ? (
				<View style={s.body} key={slug}>
					<View>
						<Text style={s.tag}>@ioi/{slug}</Text>
						<Text style={s.title}>{title}</Text>
						<Text style={s.dim}>{hint}</Text>
					</View>
					<View style={s.stage}>
						<Example slug={slug} />
					</View>
					<View style={s.nav}>
						<Button
							small
							label="←  Previous"
							onPress={() => go((page + 12) % 13)}
						/>
						<Button small label="Next  →" onPress={() => go((page + 1) % 13)} />
					</View>
				</View>
			) : (
				<ScrollView showsVerticalScrollIndicator={false}>
					<Text style={s.title}>Package demos</Text>
					<Text style={s.dim}>13 packages for React Native</Text>
					{demos.map(([id, label], i) => (
						<React.Fragment key={id}>
							{[0, 7, 9].includes(i) && (
								<Text style={[s.tag, { marginTop: 28, marginBottom: 10 }]}>
									{i === 0
										? "INTERFACE"
										: i === 7
											? "UTILITIES"
											: "NATIVE MODULES"}
								</Text>
							)}
							<Pressable
								accessibilityRole="button"
								onPress={() => go(i)}
								style={({ pressed }) => [
									s.entry,
									{ opacity: pressed ? 0.65 : 1 },
								]}
							>
								<Text style={s.tag}>{String(i + 1).padStart(2, "0")}</Text>
								<Text style={[s.brand, { flex: 1 }]}>{label}</Text>
								<Text style={s.dim}>›</Text>
							</Pressable>
						</React.Fragment>
					))}
				</ScrollView>
			)}
		</LinearGradient>
	);
}
