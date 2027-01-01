const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const theme = $("select");
try {
	theme.value = localStorage.getItem("ioi-theme") || "auto";
} catch {}
root.dataset.theme = theme.value;
theme.onchange = () => {
	root.dataset.theme = theme.value;
	try {
		localStorage.setItem("ioi-theme", theme.value);
	} catch {}
};

const mobile = matchMedia("(max-width: 840px)");
const menu = $("#menu");
function drawer(open) {
	document.body.classList.toggle("open", open);
	menu.setAttribute("aria-expanded", String(open));
	menu.setAttribute(
		"aria-label",
		open ? "Close navigation" : "Open navigation",
	);
	$("main").inert = mobile.matches && open;
	$("aside").inert = mobile.matches
		? !open
		: document.body.classList.contains("compact");
	if (open) $(".links [aria-current]")?.scrollIntoView({ block: "center" });
}
menu.onclick = () => drawer(!document.body.classList.contains("open"));
mobile.onchange = () => drawer(false);
$(".collapse").onclick = function () {
	const compact = document.body.classList.toggle("compact");
	this.setAttribute("aria-expanded", String(!compact));
	this.setAttribute(
		"aria-label",
		compact ? "Expand navigation" : "Collapse navigation",
	);
	drawer(false);
};
const pages = [...document.querySelectorAll("main > *")];
const links = [...document.querySelectorAll("aside a")];
function route() {
	const target = document.getElementById(location.hash.slice(1));
	const page = pages.find((p) => p.contains(target)) || $("#home");
	for (const p of pages) {
		p.hidden = p !== page;
		if (p.hidden) p.querySelector("video")?.pause();
	}
	document.title =
		page.id === "home"
			? "ioi Docs"
			: page.querySelector("h1").textContent + " · ioi Docs";
	const category =
		page.querySelector(".crumb a:last-child")?.hash ||
		"#" + (target?.id || page.id);
	for (const a of links) {
		const active = a.closest(".tools")
			? a.hash === category
			: a.hash === "#" + page.id;
		if (active) a.setAttribute("aria-current", "page");
		else a.removeAttribute("aria-current");
	}
	drawer(false);
	$(".links [aria-current]")?.scrollIntoView({ block: "nearest" });
	window.scrollTo(0, 0);
	if (target?.matches("section")) target.scrollIntoView();
}
route();
$(".skip").onclick = (event) => {
	event.preventDefault();
	drawer(false);
	$("main").focus();
};
window.addEventListener("hashchange", () => {
	route();
	$("main").focus({ preventScroll: true });
});
document.addEventListener("click", (e) => {
	const anchor = e.target.closest("a");
	if (anchor && anchor.hash && anchor.hash === location.hash) route();
});
for (const button of document.querySelectorAll(".copy")) {
	button.onclick = async () => {
		const code = button.closest(".snippet")?.querySelector("code");
		const text =
			code?.textContent ??
			button.closest("article").querySelector("template").content.textContent;
		const label = button.querySelector("span");
		try {
			await navigator.clipboard.writeText(text);
			label.textContent = "Copied";
		} catch {
			label.textContent = "Copy failed";
		}
		setTimeout(() => (label.textContent = "Copy"), 1800);
	};
}

const dialog = $("dialog"),
	input = $("dialog input"),
	results = $("dialog nav");
const entries = links
	.filter((a) => a.classList.contains("item"))
	.map((link) => ({
		link,
		terms: (
			link.textContent +
			" " +
			(document.getElementById(link.hash.slice(1)).querySelector("template")
				?.content.textContent ?? "")
		).toLowerCase(),
	}));
function filter() {
	const words = input.value.trim().toLowerCase().split(/\s+/);
	results.replaceChildren();
	for (const { link, terms } of entries) {
		if (!words.every((word) => terms.includes(word))) continue;
		const result = link.cloneNode(true);
		result.removeAttribute("aria-current");
		result.onclick = () => {
			dialog.close();
			drawer(false);
		};
		results.append(result);
	}
	if (!results.children.length) results.textContent = "No matching guides";
}
function search() {
	input.value = "";
	filter();
	dialog.showModal();
	input.focus();
}
input.oninput = filter;
$("dialog button").onclick = () => dialog.close();
for (const b of document.querySelectorAll(".search")) b.onclick = search;
document.addEventListener("keydown", (e) => {
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
		e.preventDefault();
		if (!dialog.open) search();
	} else if (dialog.open) {
		const current = document.activeElement;
		if (e.key === "Enter" && current === input)
			results.firstElementChild?.click();
		if (e.key === "ArrowDown" || e.key === "ArrowUp") {
			e.preventDefault();
			if (e.key === "ArrowDown")
				(current === input
					? results.firstElementChild
					: current.nextElementSibling
				)?.focus();
			else if (current !== input)
				(current.previousElementSibling || input).focus();
		}
	} else if (e.key === "Escape" && document.body.classList.contains("open")) {
		drawer(false);
		menu.focus();
	}
});
