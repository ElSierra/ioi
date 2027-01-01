import { readdirSync, mkdtempSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

const out = resolve("archives");
mkdirSync(out, { recursive: true });
for (const dir of readdirSync("packages")) {
  const root = resolve("packages", dir);
  const pkg = await Bun.file(join(root, "package.json")).json();
  const archive = join(out, "ioi-" + dir + "-" + pkg.version + ".tgz");
  const cwd = mkdtempSync(join(tmpdir(), "ioi-test-"));
  try {
    const pack = Bun.spawnSync(["bun","pm","pack","--destination",out], {cwd:root,stderr:"inherit"});
    if (pack.exitCode) throw Error(dir);
    await Bun.write(join(cwd,"package.json"), JSON.stringify({private:true,dependencies:{[pkg.name]:"file:"+archive.replaceAll("\\","/")}}));
    const result = Bun.spawnSync(["bun","install","--ignore-scripts","--omit","peer"],{cwd,stderr:"inherit"});
    if (result.exitCode) throw Error(dir);
    const scope = join(cwd,"node_modules","@ioi");
    if (readdirSync(scope).join() !== dir) throw Error("Unexpected sibling package");
    const required = [pkg.main,pkg.types,"README.md"];
    if (existsSync(join(root,"nitro.json"))) required.push("nitrogen/generated/android","nitrogen/generated/ios","android/build.gradle","ios",readdirSync(root).find(f=>f.endsWith(".podspec"))!);
    for(const file of required) if(!existsSync(join(scope,dir,file))) throw Error(dir+" missing "+file);
    console.log("Installed",pkg.name);
  } finally {
    rmSync(cwd,{recursive:true,force:true});
  }
}
