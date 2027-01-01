import React, { useState, useRef } from "react";
import { View, Text, ScrollView } from "react-native";
import { VoiceOrb } from "@ioi/voice-orb";
import { FoldingTabs } from "@ioi/folding-tabs";
import { PulseLoader } from "@ioi/pulse-loader";
import { BlurTarget, ProgressiveBlur } from "@ioi/progressive-blur";
import { LiquidRefresh, useLiquidRefresh } from "@ioi/liquid-refresh";
import { AnimatedSplash } from "@ioi/animated-splash";
import { BrandedQr } from "@ioi/branded-qr";
import { wifiQrText, parseWifiQr } from "@ioi/wifi-qr";
import { UpdateGate } from "@ioi/update-gate";
import { Button, styles as s } from "./ui";

export function Orb() {
	const [active, set] = useState(true);
	return (
		<View style={s.panel}>
			<View style={{ marginVertical: 42 }}>
				<VoiceOrb size={192} active={active} amplitude={active ? 0.92 : 0} />
			</View>
			<Button
				label={active ? "Pause motion" : "Start motion"}
				onPress={() => set(!active)}
			/>
		</View>
	);
}
export function Tabs() {
	const [tab, set] = useState("Home");
	return (
		<View style={s.panel}>
			<Text style={s.title}>{tab}</Text>
			<FoldingTabs
				selected={tab}
				onSelect={set}
				tabs={["Home", "Inbox", "Saved"].map((key) => ({ key, label: key }))}
			/>
		</View>
	);
}
export function Loader() {
	const [fast, set] = useState(false);
	return (
		<View style={s.panel}>
			<PulseLoader
				size={142}
				duration={fast ? 510 : 1300}
				color={fast ? "#45efc0" : "#70c4ff"}
				accent="#6ab5ff"
			/>
			<Button
				label={fast ? "Slow down" : "Speed up"}
				onPress={() => set(!fast)}
			/>
		</View>
	);
}
export function Codes({ slug }) {
	const [alt, set] = useState(false);
	const wifi = slug === "wifi-qr";
	const text = wifi
		? wifiQrText({ ssid: alt ? "Garden" : "Studio" })
		: "https://elsierra.github.io/ioi/#branded-qr";
	return (
		<View style={s.panel}>
			<View style={{ borderRadius: 18, overflow: "hidden" }}>
				<BrandedQr
					size={236}
					value={text}
					ink={alt ? "#481884" : "#102044"}
					eye={alt ? "#ae2683" : "#1867e0"}
					logo={
						wifi ? undefined : (
							<View
								style={{
									backgroundColor: alt ? "#ae2683" : "#1867e0",
									flex: 1,
									justifyContent: "center",
									alignItems: "center",
									borderRadius: 10,
								}}
							>
								<Text
									style={{ fontSize: 17, fontWeight: "900", color: "white" }}
								>
									ioi
								</Text>
							</View>
						)
					}
				/>
			</View>
			<Text style={s.brand}>
				{wifi ? parseWifiQr(text).ssid + " · Open network" : "ioi Docs"}
			</Text>
			<Button
				label={wifi ? "Switch network" : "Change palette"}
				onPress={() => set(!alt)}
			/>
		</View>
	);
}
export function Updates() {
	const [version, set] = useState(12);
	const [required, toggle] = useState(false);
	return (
		<View style={[s.panel, { flex: 1 }]}>
			<View
				style={{
					width: "100%",
					height: 250,
					borderRadius: 22,
					overflow: "hidden",
				}}
			>
				<UpdateGate
					key={String(required)}
					minimum={required ? 14 : 10}
					latest={14}
					current={version}
					onUpdate={() => set(14)}
				>
					<View
						style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
					>
						<Text style={s.title}>Welcome</Text>
						<Text style={s.dim}>Demo build {version}</Text>
					</View>
				</UpdateGate>
			</View>
			<Button
				label={required ? "Try optional update" : "Try required update"}
				onPress={() => {
					set(12);
					toggle(!required);
				}}
			/>
			<Text style={s.dim}>Updates only change this demo.</Text>
		</View>
	);
}
const rows = [
	"Concept sketches",
	"Audio notes",
	"Typography",
	"Weekly review",
	"Prototype",
	"Team photos",
	"Launch plan",
	"Brand assets",
	"Color palette",
	"New ideas",
	"Animation tests",
];
function Rows({ count = 0 }) {
	return rows.map((_, i) => (
		<View
			key={i}
			style={[
				s.row,
				{ padding: 14, borderBottomColor: "#334561", borderBottomWidth: 1 },
			]}
		>
			<View
				style={{
					width: 46,
					height: 46,
					borderRadius: 14,
					backgroundColor: ["#6d94fa", "#54dfcf", "#fcad73", "#c0a5ff"][
						(i + count) % 4
					],
				}}
			/>
			<Text style={s.brand}>{rows[(i + count) % rows.length]}</Text>
		</View>
	));
}
export function Refresh() {
	const [count, set] = useState(0);
	const state = useLiquidRefresh(
		async () => {
			await new Promise((r) => setTimeout(r, 1200));
			set((c) => c + 1);
		},
		() => {},
	);
	return (
		<ScrollView
			style={{ width: "100%" }}
			refreshControl={<LiquidRefresh {...state} />}
		>
			<Rows count={count} />
		</ScrollView>
	);
}
export function Blur() {
	const target = useRef(null);
	const [bottom, set] = useState(false);
	return (
		<View style={[s.panel, { flex: 1 }]}>
			<View
				style={{ flex: 1, width: "100%", overflow: "hidden", borderRadius: 18 }}
			>
				<BlurTarget
					ref={target}
					style={{ flex: 1, backgroundColor: "#25334c" }}
				>
					<Rows />
				</BlurTarget>
				<ProgressiveBlur
					edge={bottom ? "bottom" : "top"}
					height={240}
					blurTarget={target}
					tint="dark"
					intensity={94}
					style={{
						position: "absolute",
						left: 0,
						right: 0,
						[bottom ? "bottom" : "top"]: 0,
					}}
				/>
			</View>
			<Button
				label={bottom ? "Blur top" : "Blur bottom"}
				onPress={() => set(!bottom)}
			/>
		</View>
	);
}
const intro = {
	v: "5.7.4",
	fr: 30,
	ip: 0,
	op: 60,
	w: 240,
	h: 240,
	layers: [0, 1, 2].map((i) => ({
		ty: 4,
		ind: i + 1,
		ip: 0,
		op: 60,
		st: 0,
		sr: 1,
		ks: {
			o: { a: 0, k: 100 },
			r: { a: 0, k: 0 },
			a: { a: 0, k: [0, 0, 0] },
			s: { a: 0, k: [100, 100, 100] },
			p: {
				a: 1,
				k: [0, 1, 2, 3].map((n) => ({
					t: i * 4 + n * 12,
					s: [60 + i * 60, [270, 82, 144, 120][n], 0],
					i: { x: 0.35, y: 1 },
					o: { x: 0.65, y: 0 },
				})),
			},
		},
		shapes: [
			{ ty: "el", p: { a: 0, k: [0, 0] }, s: { a: 0, k: [46, 46] } },
			{
				ty: "fl",
				c: {
					a: 0,
					k: [
						[0.33, 0.61, 1, 1],
						[0.35, 0.94, 0.81, 1],
						[0.77, 0.57, 1, 1],
					][i],
				},
				o: { a: 0, k: 100 },
				r: 1,
			},
		],
	})),
};
export function Splash() {
	const [key, set] = useState(0);
	return (
		<View style={{ flex: 1, width: "100%" }}>
			<AnimatedSplash key={key} source={intro} ready background="#132038">
				<View style={[s.panel, { flex: 1 }]}>
					<Text style={s.title}>Welcome to ioi</Text>
					<Button label="Replay animation" onPress={() => set(key + 1)} />
				</View>
			</AnimatedSplash>
		</View>
	);
}
