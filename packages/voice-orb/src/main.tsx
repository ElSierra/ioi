import { Canvas, Fill, Shader, Skia } from "@shopify/react-native-skia";
import { useEffect, type ReactNode } from "react";
import { View, StyleSheet } from "react-native";
import {
	useDerivedValue,
	useSharedValue,
	useFrameCallback,
	useReducedMotion,
	withTiming,
} from "react-native-reanimated";
import { glowScale, orbShader, orbFrontShader } from "./orb-shader";

export type VoiceOrbProps = {
	size?: number;
	amplitude?: number;
	active?: boolean;
	colors?: readonly [string, string, string];
	children?: ReactNode;
};
const ball = Skia.RuntimeEffect.Make(orbShader);
const glass = Skia.RuntimeEffect.Make(orbFrontShader);
export function VoiceOrb({
	size = 160,
	amplitude = 0,
	active = true,
	colors = ["#2563EB", "#2DD4BF", "#FFFFFF"],
	children,
}: VoiceOrbProps) {
	const time = useSharedValue(0);
	const energy = useSharedValue(0);
	const reduced = useReducedMotion();
	const frame = useFrameCallback(({ timeSincePreviousFrame }) => {
		time.value += Math.min(timeSincePreviousFrame ?? 0, 64) / 1000;
	}, false);
	useEffect(() => {
		frame.setActive(active && !reduced);
		return () => frame.setActive(false);
	}, [active, reduced, frame]);
	useEffect(() => {
		energy.value = withTiming(
			active && !reduced ? Math.min(1, Math.max(0, amplitude)) : 0,
			{ duration: 110 },
		);
	}, [active, reduced, amplitude, energy]);
	const width = size * glowScale;
	const [blue, teal, light] = colors.map((c) => Array.from(Skia.Color(c)));
	const uniforms = useDerivedValue(() => ({
		size: width,
		time: time.value,
		energy: energy.value,
		blue,
		teal,
		light,
	}));
	if (!ball || !glass)
		throw new Error("VoiceOrb requires Skia runtime shaders");
	return (
		<View
			style={{
				width: size,
				height: size,
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<View
				pointerEvents="none"
				style={{ position: "absolute", width, height: width }}
			>
				<Canvas style={StyleSheet.absoluteFill}>
					<Fill>
						<Shader source={ball} uniforms={uniforms} />
					</Fill>
				</Canvas>
			</View>
			{children}
			<View
				pointerEvents="none"
				style={{ position: "absolute", width, height: width }}
			>
				<Canvas style={StyleSheet.absoluteFill}>
					<Fill>
						<Shader source={glass} uniforms={uniforms} />
					</Fill>
				</Canvas>
			</View>
		</View>
	);
}
