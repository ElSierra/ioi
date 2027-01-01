import type { ComponentType, ReactElement } from "react";
import type { ViewProps } from "react-native";
import NativeMask from "@react-native-masked-view/masked-view";
import { BlurTargetView, BlurView, type BlurViewProps } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

// MaskedView 0.3 extends NativeMethods, which React Native 0.88 removed.
const MaskedView = NativeMask as unknown as ComponentType<
	ViewProps & { maskElement: ReactElement }
>;
export { BlurTargetView as BlurTarget };
export type ProgressiveBlurProps = Pick<
	BlurViewProps,
	"blurTarget" | "tint" | "intensity" | "style" | "blurMethod"
> & { edge?: "top" | "bottom" | "all"; height?: number };

export function ProgressiveBlur({
	edge = "top",
	height = 96,
	style,
	blurMethod = "dimezisBlurView",
	...props
}: ProgressiveBlurProps) {
	const blur = (
		<BlurView
			{...props}
			blurMethod={blurMethod}
			style={StyleSheet.absoluteFill}
		/>
	);
	return (
		<View pointerEvents="none" style={[{ height }, style]}>
			{edge === "all" ? (
				blur
			) : (
				<MaskedView
					style={{ flex: 1 }}
					maskElement={
						<LinearGradient
							style={{ flex: 1 }}
							colors={
								edge === "top"
									? ["black", "transparent"]
									: ["transparent", "black"]
							}
						/>
					}
				>
					{blur}
				</MaskedView>
			)}
		</View>
	);
}
