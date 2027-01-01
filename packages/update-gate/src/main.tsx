import { useState, type ReactNode } from "react";
import { Button, Text, View } from "react-native";
import { updateStatus, type VersionPolicy } from "./policy";
export { updateStatus, type VersionPolicy };
export type UpdateGateProps = VersionPolicy & {
	onUpdate: () => void;
	children: ReactNode;
};
export function UpdateGate({ children, onUpdate, ...policy }: UpdateGateProps) {
	const [dismissed, setDismissed] = useState<number>();
	const status = updateStatus(policy);
	if (
		status === "current" ||
		(status === "optional" && dismissed === policy.latest)
	)
		return <>{children}</>;
	return (
		<View
			style={{
				flex: 1,
				justifyContent: "center",
				padding: 24,
				gap: 16,
				backgroundColor: "white",
			}}
		>
			<Text
				accessibilityRole="header"
				style={{ fontSize: 22, fontWeight: "700", color: "black" }}
			>
				{status === "required" ? "Update required" : "Update available"}
			</Text>
			<Button title="Update now" onPress={onUpdate} />
			{status === "optional" && (
				<Button title="Later" onPress={() => setDismissed(policy.latest)} />
			)}
		</View>
	);
}
