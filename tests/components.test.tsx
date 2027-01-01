import { test, expect, mock } from "bun:test";
import React from "react";
import { create, act } from "react-test-renderer";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
mock.module("react-native", () => ({
	View: "View",
	Text: "Text",
	Pressable: "Pressable",
	RefreshControl: "RefreshControl",
	StyleSheet: { absoluteFill: {} },
	AccessibilityInfo: {
		isReduceMotionEnabled: async () => false,
		addEventListener: () => ({ remove() {} }),
	},
	Animated: {
		View: "AnimatedView",
		Value: class {
			interpolate() {
				return 1;
			}
			stopAnimation() {}
			setValue() {}
		},
		timing: () => ({ start() {} }),
		loop: () => ({ start() {}, stop() {} }),
	},
	Easing: { out: () => 0 },
}));
mock.module("lottie-react-native", () => ({ default: "Animation" }));
mock.module("expo-blur", () => ({
	BlurView: "Blur",
	BlurTargetView: "Target",
}));
mock.module("expo-linear-gradient", () => ({ LinearGradient: "Gradient" }));
mock.module("@react-native-masked-view/masked-view", () => ({
	default: "Mask",
}));
mock.module("react-native-svg", () => ({ SvgXml: "Svg" }));
mock.module("@shopify/react-native-skia", () => ({
	Canvas: "Canvas",
	Fill: "Fill",
	Shader: "Shader",
	Skia: { Color: () => [0, 0, 0, 1], RuntimeEffect: { Make: () => ({}) } },
}));
mock.module("react-native-reanimated", () => ({
	useSharedValue: (value) => ({ value }),
	useFrameCallback: () => ({ setActive() {} }),
	useDerivedValue: (f) => f(),
	useReducedMotion: () => false,
	withTiming: (v) => v,
}));
const { AnimatedSplash } = await import("../packages/animated-splash");
const { FoldingTabs } = await import("../packages/folding-tabs");
const { LiquidRefresh, useLiquidRefresh } = await import(
	"../packages/liquid-refresh"
);
const { PulseLoader } = await import("../packages/pulse-loader");
const { VoiceOrb } = await import("../packages/voice-orb");
const { ProgressiveBlur } = await import("../packages/progressive-blur");
const { BrandedQr } = await import("../packages/branded-qr");
async function mount(element) {
	let tree;
	await act(async () => {
		tree = create(element);
	});
	return tree;
}
test("ready and animation are both required", async () => {
	const finish = mock();
	const splash = (ready) => (
		<AnimatedSplash ready={ready} source={1} onFinish={finish}>
			App
		</AnimatedSplash>
	);
	const tree = await mount(splash(false));
	await act(() =>
		tree.root.findByType("Animation").props.onAnimationFinish(false),
	);
	expect(finish).not.toHaveBeenCalled();
	await act(() => tree.update(splash(true)));
	expect(finish).toHaveBeenCalledTimes(1);
	expect(tree.root.findAllByType("Animation")).toHaveLength(0);
	await act(() => tree.unmount());
});
test("select and fold tabs", async () => {
	const select = mock();
	const tree = await mount(
		<FoldingTabs
			tabs={[
				{ key: "a", label: "Home" },
				{ key: "b", label: "More" },
			]}
			selected="a"
			onSelect={select}
		/>,
	);
	await act(() =>
		tree.root.findByProps({ accessibilityLabel: "More" }).props.onPress(),
	);
	expect(select).toHaveBeenCalledWith("b");
	await act(() =>
		tree.root
			.findByProps({ accessibilityLabel: "Collapse tabs" })
			.props.onPress(),
	);
	expect(tree.root.findAllByProps({ accessibilityRole: "tab" })).toHaveLength(
		0,
	);
	await act(() => tree.unmount());
});
test("native view props", async () => {
	const tree = await mount(
		<>
			<LiquidRefresh refreshing color="red" />
			<VoiceOrb amplitude={2} />
			<PulseLoader />
			<ProgressiveBlur edge="bottom" />
			<BrandedQr value="test" />
		</>,
	);
	expect(tree.root.findByType("RefreshControl").props.colors).toEqual(["red"]);
	expect(tree.root.findAllByType("Shader")).toHaveLength(2);
	expect(tree.root.findByType("Mask").props.maskElement.props.colors).toEqual([
		"transparent",
		"black",
	]);
	expect(tree.root.findByType("Svg").props.xml).toContain("<svg");
	expect(
		tree.root.findByProps({ accessibilityRole: "progressbar" }).props
			.accessibilityLabel,
	).toBe("Loading");
	await act(() => tree.unmount());
});

test("ignore duplicate refresh gestures until settlement", async () => {
	const task = Promise.withResolvers();
	const work = mock(() => task.promise);
	const failure = mock();
	function Demo() {
		return <LiquidRefresh {...useLiquidRefresh(work, failure)} />;
	}
	const tree = await mount(<Demo />);
	const refresh = tree.root.findByType("RefreshControl").props.onRefresh;
	await act(() => {
		void refresh();
		void refresh();
	});
	expect(work).toHaveBeenCalledTimes(1);
	expect(tree.root.findByType("RefreshControl").props.refreshing).toBe(true);
	await act(async () => {
		task.reject("offline");
		await Promise.resolve();
	});
	expect(failure).toHaveBeenCalledWith("offline");
	expect(tree.root.findByType("RefreshControl").props.refreshing).toBe(false);
	await act(() => tree.unmount());
});
