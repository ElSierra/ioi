export type VersionPolicy = {
	current: number;
	minimum: number;
	latest: number;
};
export function updateStatus({ current, minimum, latest }: VersionPolicy) {
	if (
		[current, minimum, latest].some((n) => !Number.isSafeInteger(n) || n < 0) ||
		minimum > latest
	)
		throw new Error("Invalid build numbers");
	return current < minimum
		? "required"
		: current < latest
			? "optional"
			: "current";
}
