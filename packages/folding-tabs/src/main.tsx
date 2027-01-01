import { useEffect, useState, useRef, type ReactNode } from "react";
import {
	Animated,
	Pressable,
	Text,
	View,
	AccessibilityInfo,
} from "react-native";

export type Tab = {
	key: string;
	label: string;
	icon?: (selected: boolean) => ReactNode;
	badge?: string;
};
export type FoldingTabsProps = {
	tabs: readonly Tab[];
	selected: string;
	onSelect: (key: string) => void;
	collapsed?: boolean;
	onCollapsedChange?: (collapsed: boolean) => void;
	background?: string;
	foreground?: string;
	accent?: string;
};

export function FoldingTabs({
	tabs,
	selected,
	onSelect,
	collapsed,
	onCollapsedChange,
	background = "#111113",
	foreground = "#FFFFFF",
	accent = "#3B82F6",
}: FoldingTabsProps) {
	const [local, setLocal] = useState(false);
	const folded = collapsed ?? local;
	const progress = useRef(new Animated.Value(folded ? 0 : 1)).current;
	useEffect(() => {
		let current = true;
		AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
			if (current)
				Animated.timing(progress, {
					toValue: folded ? 0 : 1,
					duration: reduced ? 0 : 220,
					useNativeDriver: false,
				}).start();
		});
		return () => {
			current = false;
			progress.stopAnimation();
		};
	}, [folded, progress]);
	const toggle = () => {
		setLocal(!folded);
		onCollapsedChange?.(!folded);
	};
	const active = tabs.find((tab) => tab.key === selected);
	return (
		<Animated.View
			style={{
				alignSelf: "center",
				height: 56,
				borderRadius: 28,
				overflow: "hidden",
				backgroundColor: background,
				flexDirection: "row",
				alignItems: "center",
				width: progress.interpolate({
					inputRange: [0, 1],
					outputRange: ["0%", "100%"],
				}),
				minWidth: 56,
			}}
		>
			{!folded && (
				<View role="tablist" style={{ flex: 1, flexDirection: "row" }}>
					{tabs.map((tab) => {
						const chosen = tab.key === selected;
						return (
							<Pressable
								key={tab.key}
								accessibilityRole="tab"
								accessibilityLabel={[tab.label, tab.badge]
									.filter(Boolean)
									.join(", ")}
								accessibilityState={{ selected: chosen }}
								onPress={() => onSelect(tab.key)}
								style={({ pressed }) => ({
									flex: 1,
									alignItems: "center",
									justifyContent: "center",
									minHeight: 48,
									borderRadius: 24,
									backgroundColor: chosen ? accent : "transparent",
									opacity: pressed ? 0.7 : 1,
								})}
							>
								{tab.icon?.(chosen)}
								<Text
									numberOfLines={1}
									style={{
										color: foreground,
										fontSize: 12,
										fontWeight: chosen ? "700" : "400",
									}}
								>
									{tab.label}
								</Text>
								{tab.badge && (
									<Text
										style={{
											position: "absolute",
											top: 0,
											right: 2,
											color: foreground,
											backgroundColor: background,
											borderRadius: 9,
											paddingHorizontal: 4,
										}}
									>
										{tab.badge}
									</Text>
								)}
							</Pressable>
						);
					})}
				</View>
			)}
			<Pressable
				accessibilityRole="button"
				accessibilityState={{ expanded: !folded }}
				accessibilityLabel={folded ? "Expand tabs" : "Collapse tabs"}
				onPress={toggle}
				style={{
					width: 56,
					height: 56,
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{folded && active?.icon ? (
					active.icon(true)
				) : (
					<Text style={{ color: foreground, fontSize: 24 }}>
						{folded ? "+" : "−"}
					</Text>
				)}
			</Pressable>
		</Animated.View>
	);
}
