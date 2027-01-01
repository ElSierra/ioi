import {
	useState,
	useEffect,
	useRef,
	type ComponentProps,
	type ReactNode,
} from "react";
import LottieView from "lottie-react-native";
import { View, StyleSheet, AccessibilityInfo } from "react-native";

export type AnimatedSplashProps = {
	source: ComponentProps<typeof LottieView>["source"];
	ready: boolean;
	children: ReactNode;
	size?: number;
	background?: string;
	onLayoutReady?: () => void;
	onFinish?: () => void;
	timeoutMs?: number;
};
export function AnimatedSplash({
	source,
	ready,
	children,
	size = 180,
	background = "#FFFFFF",
	onLayoutReady,
	onFinish,
	timeoutMs = 6000,
}: AnimatedSplashProps) {
	const [finished, setFinished] = useState(false);
	const [hidden, setHidden] = useState(false);
	const laidOut = useRef(false);
	const notified = useRef(false);
	useEffect(() => {
		let mounted = true;
		const timeout = setTimeout(() => setFinished(true), timeoutMs);
		AccessibilityInfo.isReduceMotionEnabled().then((value) => {
			if (mounted && value) setFinished(true);
		});
		return () => {
			mounted = false;
			clearTimeout(timeout);
		};
	}, [timeoutMs]);
	useEffect(() => {
		if (!finished || !ready || notified.current) return;
		notified.current = true;
		setHidden(true);
		onFinish?.();
	}, [finished, ready, onFinish]);
	return (
		<View
			style={{ flex: 1 }}
			onLayout={() => {
				if (!laidOut.current) {
					laidOut.current = true;
					onLayoutReady?.();
				}
			}}
		>
			<View
				style={{ flex: 1 }}
				pointerEvents={hidden ? "auto" : "none"}
				accessibilityElementsHidden={!hidden}
				importantForAccessibility={hidden ? "auto" : "no-hide-descendants"}
			>
				{children}
			</View>
			{!hidden && (
				<View
					accessibilityLabel="Loading"
					accessible
					accessibilityRole="progressbar"
					style={[
						StyleSheet.absoluteFill,
						{
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: background,
						},
					]}
				>
					<LottieView
						source={source}
						autoPlay
						loop={false}
						style={{ width: size, height: size }}
						onAnimationFinish={(cancelled) => {
							if (!cancelled) setFinished(true);
						}}
						onAnimationFailure={() => setFinished(true)}
					/>
				</View>
			)}
		</View>
	);
}
