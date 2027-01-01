import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, View, Easing } from "react-native";
export type PulseLoaderProps = {
	size?: number;
	color?: string;
	accent?: string;
	duration?: number;
	label?: string;
};
export function PulseLoader({
	size = 64,
	color = "#2563EB",
	accent = "#0D9488",
	duration = 1100,
	label = "Loading",
}: PulseLoaderProps) {
	const [reduced, setReduced] = useState(true);
	const phase = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		let mounted = true;
		AccessibilityInfo.isReduceMotionEnabled().then((value) => {
			if (mounted) setReduced(value);
		});
		const sub = AccessibilityInfo.addEventListener(
			"reduceMotionChanged",
			setReduced,
		);
		return () => {
			mounted = false;
			sub.remove();
		};
	}, []);
	useEffect(() => {
		phase.setValue(0);
		if (reduced) return;
		const loop = Animated.loop(
			Animated.timing(phase, {
				toValue: 1,
				duration: Math.max(200, duration),
				easing: Easing.out(Easing.quad),
				useNativeDriver: true,
				isInteraction: false,
			}),
		);
		loop.start();
		return () => loop.stop();
	}, [phase, duration, reduced]);
	return (
		<View
			accessible
			accessibilityRole="progressbar"
			accessibilityLabel={label}
			style={{
				width: size,
				height: size,
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<Animated.View
				style={{
					width: size,
					height: size,
					borderRadius: size / 2,
					borderColor: accent,
					borderWidth: 2,
					opacity: phase.interpolate({
						inputRange: [0, 1],
						outputRange: [0.9, 0],
					}),
					transform: [
						{
							scale: phase.interpolate({
								inputRange: [0, 1],
								outputRange: [0.43, 1],
							}),
						},
					],
				}}
			>
				<View
					style={{
						position: "absolute",
						right: size * 0.09,
						top: size * 0.09,
						width: size * 0.1,
						height: size * 0.1,
						borderRadius: size,
						backgroundColor: color,
					}}
				/>
			</Animated.View>
			<View
				style={{
					position: "absolute",
					width: size * 0.22,
					height: size * 0.22,
					borderRadius: size,
					backgroundColor: color,
				}}
			/>
		</View>
	);
}
