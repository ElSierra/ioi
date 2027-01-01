import { icon, type Icon } from "./docs-icons";

const groups = [
	{
		id: "interface",
		label: "User interface",
		glyph: "layers",
		headline: "Explore UI components for iOS and Android",
		cta: "Browse components",
		names: [
			"animated-splash",
			"branded-qr",
			"folding-tabs",
			"liquid-refresh",
			"progressive-blur",
			"pulse-loader",
			"voice-orb",
		],
	},
	{
		id: "native",
		label: "Native modules",
		glyph: "phone",
		headline: "Connect to native device features",
		cta: "Explore native modules",
		names: ["nitro-google-signin", "nitro-msal", "nitro-speech", "wifi-join"],
	},
	{
		id: "utilities",
		label: "Utilities",
		glyph: "code",
		headline: "Manage app updates and Wi-Fi QR codes",
		cta: "View utilities",
		names: ["update-gate", "wifi-qr"],
	},
] as const;
const escape = Bun.escapeHTML;
const captions: Record<string, string> = {
	"nitro-google-signin": "Checking Google sign-in without a client ID",
	"nitro-msal": "Checking Microsoft sign-in without a client ID",
	"wifi-join": "Entering a network name without connecting",
	"nitro-speech": "Requesting microphone permission",
	"update-gate": "Simulating an app update",
};
const apk =
	"https://github.com/ElSierra/ioi/releases/download/gallery-v0.1.0/ioi-gallery.apk";
function recording(name: string, label: string) {
	const caption = captions[name] || label + " on Android";
	return `<h2>Android demo</h2><div class="recording">
		<video controls playsinline preload="none" aria-label="${escape(caption)}" poster="demos/${name}.webp" src="demos/${name}.mp4"></video>
		<div><h3>${escape(caption)}</h3><p>Silent screen recording from a Pixel emulator.</p><a href="${apk}">Download demo APK ${icon("external")}</a></div></div>`;
}
const names = groups.flatMap((g) => [...g.names] as string[]);
const title = (slug: string) =>
	slug
		.split("-")
		.map(
			(s) =>
				({ qr: "QR", wifi: "Wi-Fi", msal: "MSAL", signin: "Sign-In" })[s] ??
				s[0].toUpperCase() + s.slice(1),
		)
		.join(" ");
const copy = (label: string) =>
	`<button class="copy" aria-label="Copy ${label}">${icon("copy")}<span aria-live="polite">Copy</span></button>`;
function code(source: string, shell = true) {
	const highlighted = source
		.split(
			/(\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:import|return|from|if|await|const|bunx?|\d+)\b)/g,
		)
		.map((s, i) =>
			i % 2
				? `<span class="${s.startsWith("//") ? "comment" : /^['"]/.test(s) ? "string" : "keyword"}">${escape(s)}</span>`
				: escape(s),
		)
		.join("");
	return `<div class="snippet"><div>${icon(shell ? "terminal" : "code")}${shell ? "Terminal" : "Example.tsx"}${copy(shell ? "commands" : "example")}</div><pre tabindex="0"><code>${highlighted}</code></pre></div>`;
}
const mark = `<a class="brand" href="#home" aria-label="ioi Docs home"><svg viewBox="0 0 49 26" width="49" height="26" fill="currentColor" aria-hidden="true"><circle cx="5" cy="4" r="3.6"/><circle cx="44" cy="4" r="3.6"/><path d="M2 10h6v15H2zm39 0h6v15h-6z"/><circle cx="24.5" cy="14" r="9" stroke="currentColor" fill="none" stroke-width="6"/></svg><i>${icon("book")}</i>Docs</a>`;
const shortcuts = [{ id: "home", label: "Home", glyph: "home" }, ...groups]
	.map(
		(g) =>
			`<a title="${g.label}" aria-label="${g.label}" href="#${g.id}">${icon(g.glyph as Icon)}</a>`,
	)
	.join("");
let sidebar = "",
	guides = "",
	catalog = "",
	banners = "";
for (const g of groups) {
	const heading = `${icon(g.glyph)}${g.label}`;
	sidebar += `<h2><a href="#${g.id}">${heading}</a></h2>`;
	banners += `<a class="banner ${g.id}" href="#${g.id}"><h2>${g.headline}</h2><span>${g.cta}${icon("arrow")}</span><img src="${g.id}.svg" alt=""></a>`;
	catalog += `<section id="${g.id}"><h2>${heading}</h2><div class="list">`;
	for (const name of g.names) {
		const root = "packages/" + name;
		const md = (await Bun.file(root + "/README.md").text())
			.replaceAll("\r\n", "\n")
			.trim();
		const pkg = await Bun.file(root + "/package.json").json();
		const parts = md.split("```");
		if (
			parts.length !== 5 ||
			!parts[1].startsWith("sh") ||
			!parts[3].startsWith("tsx")
		)
			throw Error("Unexpected guide format: " + name);
		const summary = escape(parts[0].split("\n").slice(1).join(" ").trim());
		const peers = Object.entries(pkg.peerDependencies ?? {})
			.map(
				([p, v]) =>
					`<div><dt>${escape(p)}</dt><dd><code>${escape(String(v))}</code></dd></div>`,
			)
			.join("");
		const label = title(name);
		const i = names.indexOf(name);
		sidebar += `<a class="item" href="#${name}">${label}</a>`;
		catalog += `<a href="#${name}"><div><strong>${label}</strong><p>${summary}</p></div>${icon("next")}</a>`;
		guides += `<article id="${name}" class="${g.id}">
   <nav class="crumb"><a href="#packages">Packages</a>${icon("next")}<a href="#${g.id}">${g.label}</a></nav>
   <h1><i>${icon(name === "nitro-speech" ? "mic" : name === "wifi-join" ? "wifi" : name.endsWith("-qr") ? "qr" : name === "update-gate" ? "update" : g.glyph)}</i>${label}</h1>
   <p class="intro">${summary}</p>
   <div class="badges">${name === "wifi-qr" ? "<span>TypeScript</span>" : `<span>Android${name === "wifi-join" ? " 11+" : ""}</span><span>iOS${g.id === "native" ? " 17+" : ""}</span><span>${g.id === "native" ? "Development build" : "React Native"}</span>`}</div>
   <div class="meta">${icon("box")}<code>${pkg.name}</code> v${pkg.version}${copy("guide")}</div>
   <h2>Installation</h2><p>Copy the <a href="#installation">package archive</a> into your app directory, then run the install command below.</p>
   ${code(parts[1].slice(2).trim())}
   ${recording(name, label)}
   <h2>Usage</h2>${code(parts[3].slice(3).trim(), false)}
   <h2>${g.id === "native" ? "Native setup" : "Usage notes"}</h2>
   ${parts[4]
			.trim()
			.split(/\n\n+/)
			.map((p) => `<p>${escape(p)}</p>`)
			.join("")}
   ${g.id === "native" ? '<p class="note">These emulator previews cover setup. Verify native behavior on physical devices before shipping.</p>' : ""}
   ${peers ? `<h2>Peer dependencies</h2><dl>${peers}</dl>` : ""}
   <footer><a href="#${names[i - 1] ?? "packages"}">← ${title(names[i - 1] ?? "packages")}</a><a href="#${names[i + 1] ?? "home"}">${title(names[i + 1] ?? "home")} →</a></footer>
   <template>${escape(md)}</template></article>`;
	}
	catalog += "</div></section>";
}

await Bun.write(
	"docs/index.html",
	`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>ioi Docs</title><link rel="stylesheet" href="style.css">
<script defer src="docs.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><button class="mobile" id="menu" aria-label="Open navigation" aria-expanded="false">${icon("menu")}</button>${mark}
<a class="toplink" href="#packages">Packages</a><a class="toplink" href="https://github.com/ElSierra/ioi" title="Source repository">GitHub ${icon("external")}</a>
<button class="mobile search" aria-label="Search docs">${icon("search")}</button>
<label>${icon("theme")}<select aria-label="Theme"><option value="auto">Auto</option><option value="light">Light</option><option value="dark">Dark</option></select></label></header>
<aside aria-label="Documentation">
<div class="tools"><button class="search">${icon("search")}Search docs <kbd>Ctrl K</kbd></button>
<nav aria-label="Categories">${shortcuts}</nav></div>
<nav class="links" aria-label="Documentation pages"><h2>${icon("book")}Get started</h2>
<a class="item" href="#home">Overview</a><a class="item" href="#installation">Installation</a><a class="item" href="#packages">All packages</a>
${sidebar}</nav></aside>
<button class="collapse" aria-label="Collapse navigation" aria-expanded="true">${icon("next")}</button>
<main id="main" tabindex="-1">
<div id="home">
<h1>React Native packages for iOS and Android</h1>
<p class="intro">Build your app with 13 independent UI components, native modules, and utilities.</p>
<section class="quick"><h2>${icon("bolt")}Quick start</h2>
${code("bun add ./ioi-pulse-loader-0.1.0.tgz")}
<p>Start with the <a href="#installation">local archive</a> or <a href="${apk}">download the Android demo APK ↓</a>.</p></section>
${banners}</div>
<div id="installation"><h1>Installation</h1>
<p class="intro">Each package ships as a separate Bun archive. These previews are not published on npm.</p>
<h2>Get the archive</h2><p>If you have a <code>.tgz</code> file, copy it into your app directory. To build the archives yourself, clone the <a href="https://github.com/ElSierra/ioi">repository</a> and run these commands from its root.</p>
${code("bun install --frozen-lockfile\nbun run pack:all")}
<p>Choose a file from <code>archives/</code> and copy it into your app directory.</p>
<h2>Install one package</h2><p>For example, add Pulse Loader from the directory that contains your app’s package.json.</p>
${code("bun add ./ioi-pulse-loader-0.1.0.tgz")}
<h2>Check your setup</h2><p>Install the peer dependencies in the <a href="#packages">package guide</a>. Examples assume your app supplies the callbacks and assets. Rebuild after adding native dependencies.</p>
<p>Nitro modules require a development build. Test permissions, sign-in and device features on physical devices before release.</p></div>
<div id="packages"><h1>All packages</h1><p class="intro">Choose a package for installation instructions, examples, and dependencies.</p>${catalog}</div>
${guides}</main>
<dialog aria-label="Search documentation"><div>${icon("search")}<input autofocus type="search" aria-label="Search docs" placeholder="Search docs"><button aria-label="Close search">${icon("close")}</button></div><nav aria-label="Search results"></nav></dialog>
</body></html>`.replace(/^[ \t]+$/gm, ""),
);
