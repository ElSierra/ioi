import { existsSync, readdirSync } from "node:fs";
for (const dir of readdirSync("packages")) {
	const cwd = "packages/" + dir;
	if (!existsSync(cwd + "/nitro.json")) continue;
	const result = Bun.spawnSync(
		["node", "../../node_modules/nitrogen/lib/index.js"],
		{ cwd, stdout: "inherit", stderr: "inherit" },
	);
	if (result.exitCode) process.exit(result.exitCode);
}
