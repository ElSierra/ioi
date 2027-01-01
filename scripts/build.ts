import { readdirSync } from "node:fs";
for (const name of readdirSync("packages")) {
	const root = "packages/" + name;
	const child = Bun.spawnSync(
		["bun", "node_modules/typescript/bin/tsc", "--project", root],
		{ stdout: "inherit", stderr: "inherit" },
	);
	if (child.exitCode) process.exit(child.exitCode);
}
