export type Network = { ssid: string; password?: string; hidden?: boolean };
function escapeField(value: string) {
	return value.replace(/[\\;,:"]/g, "\\$&");
}
export function wifiQrText({ ssid, password, hidden }: Network) {
	if (!ssid || password === "") throw new Error("Invalid network");
	return (
		"WIFI:T:" +
		(password === undefined ? "nopass" : "WPA") +
		";S:" +
		escapeField(ssid) +
		";P:" +
		escapeField(password ?? "") +
		";" +
		(hidden ? "H:true;" : "") +
		";"
	);
}
export function parseWifiQr(text: string): Network {
	if (!text.startsWith("WIFI:") || !text.endsWith(";;"))
		throw new Error("Invalid Wi-Fi QR");
	const fields = new Map<string, string>();
	let field = "",
		escaped = false;
	for (const c of text.slice(5, -1)) {
		if (escaped) {
			field += c;
			escaped = false;
		} else if (c === "\\") escaped = true;
		else if (c === ";") {
			const i = field.indexOf(":");
			const key = field.slice(0, i);
			if (i < 1 || fields.has(key)) throw new Error("Invalid field");
			fields.set(key, field.slice(i + 1));
			field = "";
		} else field += c;
	}
	const ssid = fields.get("S"),
		security = fields.get("T"),
		password = fields.get("P");
	if (
		escaped ||
		field ||
		!ssid ||
		!(security === "nopass" || security === "WPA") ||
		(security === "WPA" ? !password : !!password)
	)
		throw new Error("Unsupported or invalid network");
	return {
		ssid,
		...(password ? { password } : {}),
		...(fields.get("H") === "true" ? { hidden: true } : {}),
	};
}
