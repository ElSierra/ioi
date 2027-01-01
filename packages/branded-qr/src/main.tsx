import { useMemo, type ReactNode } from "react";
import { View } from "react-native";
import { SvgXml } from "react-native-svg";
import { qrSvg } from "./qr-svg";
export type BrandedQrProps = {
	value: string;
	size?: number;
	logo?: ReactNode;
	label?: string;
	ink?: string;
	eye?: string;
	paper?: string;
};
export function BrandedQr({
	value,
	size = 240,
	logo,
	label = "QR code",
	ink = "#0F172A",
	eye = "#2563EB",
	paper = "#FFFFFF",
}: BrandedQrProps) {
	const code = useMemo(
		() => qrSvg(value, { ink, eye, paper }, !!logo),
		[value, ink, eye, paper, logo],
	);
	const side = code.logo * size;
	return (
		<View
			accessible
			accessibilityRole="image"
			accessibilityLabel={label}
			style={{
				width: size,
				height: size,
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<SvgXml xml={code.svg} width={size} height={size} />
			{logo ? (
				<View
					style={{
						position: "absolute",
						width: side,
						height: side,
						overflow: "hidden",
					}}
				>
					{logo}
				</View>
			) : null}
		</View>
	);
}
