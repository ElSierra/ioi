import { useCallback, useRef, useState } from "react";
import { RefreshControl, type RefreshControlProps } from "react-native";

export type LiquidRefreshProps = RefreshControlProps & {
	color?: string;
	containerColor?: string;
};

export function LiquidRefresh({
	color = "#2563EB",
	containerColor,
	...props
}: LiquidRefreshProps) {
	return (
		<RefreshControl
			tintColor={color}
			colors={[color]}
			progressBackgroundColor={containerColor}
			{...props}
		/>
	);
}

/** Keep the native spinner visible until the work settles, including synchronous errors. */
export function useLiquidRefresh(
	refresh: () => Promise<unknown>,
	onError: (error: unknown) => void,
) {
	const running = useRef(false);
	const [refreshing, setRefreshing] = useState(false);
	const onRefresh = useCallback(async () => {
		if (running.current) return;
		running.current = true;
		setRefreshing(true);
		try {
			await refresh();
		} catch (error) {
			onError(error);
		} finally {
			running.current = false;
			setRefreshing(false);
		}
	}, [refresh, onError]);
	return { refreshing, onRefresh };
}
