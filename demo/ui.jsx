import React from "react";
import { StyleSheet, Pressable, Text } from "react-native";
export function Button({ label, onPress, small, disabled }) {
	return (
		<Pressable
			disabled={disabled}
			accessibilityRole="button"
			onPress={onPress}
			style={({ pressed }) => [
				styles.button,
				small && { backgroundColor: "#212d41" },
				{ opacity: disabled || pressed ? 0.6 : 1 },
			]}
		>
			<Text
				style={{
					color: small ? "#d5e1f4" : "#08162a",
					fontSize: 15,
					fontWeight: "700",
				}}
			>
				{label}
			</Text>
		</Pressable>
	);
}
export const styles = StyleSheet.create({
	root: {
		flex: 1,
		paddingHorizontal: 22,
		paddingTop: (require("react-native").StatusBar.currentHeight || 28) + 12,
		paddingBottom: 40,
	},
	nav: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		minHeight: 48,
	},
	row: { flexDirection: "row", alignItems: "center", gap: 14 },
	body: { flex: 1, gap: 22, paddingTop: 24 },
	logo: { fontSize: 32, color: "white", fontWeight: "900", letterSpacing: -2 },
	brand: { color: "#eef4ff", fontSize: 17, fontWeight: "600" },
	dim: { color: "#adbdd5", fontSize: 15, lineHeight: 22 },
	tag: {
		fontSize: 13,
		fontFamily: "monospace",
		color: "#8fcaff",
		letterSpacing: 0.4,
	},
	title: {
		fontSize: 33,
		letterSpacing: -1.2,
		fontWeight: "800",
		color: "white",
		marginTop: 9,
		marginBottom: 5,
	},
	stage: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		borderRadius: 30,
		backgroundColor: "#121c2d",
		overflow: "hidden",
		borderColor: "#25314a",
		borderWidth: 1,
	},
	panel: {
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
		gap: 22,
		padding: 20,
	},
	button: {
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#92ccff",
		paddingHorizontal: 21,
		minHeight: 48,
		borderRadius: 26,
	},
	entry: {
		flexDirection: "row",
		alignItems: "center",
		gap: 18,
		backgroundColor: "#162237",
		borderRadius: 16,
		padding: 18,
		marginBottom: 7,
	},
	field: {
		width: "100%",
		color: "white",
		borderWidth: 1,
		borderColor: "#61708d",
		fontSize: 16,
		padding: 14,
		borderRadius: 14,
	},
});
