const groups = {
  "Interface": ["animated-splash","branded-qr","folding-tabs","liquid-refresh","progressive-blur","pulse-loader","voice-orb"],
  "Native modules": ["nitro-google-signin","nitro-msal","nitro-speech","wifi-join"],
  "Utilities": ["update-gate","wifi-qr"]
};
let nav = "", content = "";
for (const [group, names] of Object.entries(groups)) {
  nav += `<h2>${group}</h2>`;
  for (const name of names) {
    const root = "packages/" + name;
    const readme = await Bun.file(root + "/README.md").text();
    const pkg = await Bun.file(root + "/package.json").json();
    const peers = Object.entries(pkg.peerDependencies ?? {}).map(([p,v])=>p+" "+Bun.escapeHTML(String(v))).join(" · ");
    nav += `<a href="#${name}">${name}</a>`;
    content += `<article id="${name}"><small>${group} / v${pkg.version}</small>
      <h2>@ioi/${name}</h2>${Bun.markdown.html(readme.slice(readme.indexOf("\n")))}
      ${peers ? "<footer>Peer dependencies<br>"+peers+"</footer>" : ""}</article>`;
  }
}
await Bun.write("docs/index.html",`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>@ioi · React Native package reference</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f8fc;color:#172339;font:16px/1.6 system-ui}
.layout{display:grid;grid-template-columns:240px minmax(0,1fr);gap:5vw;max-width:1140px;margin:auto;padding:42px 4%}
nav{position:sticky;top:24px;max-height:93vh;overflow:auto;align-self:start}
nav strong{font:bold 32px monospace;letter-spacing:-2px}nav h2,small{font-size:12px;text-transform:uppercase;letter-spacing:.12em;color:#56627b;margin:24px 0 6px;font-weight:700}
a{display:block;color:inherit;text-decoration:none;padding:5px 10px;border-radius:7px}a:hover,a[aria-current]{background:#dfe8ff;color:#2049b4}
header{background:#17388b;color:white;padding:clamp(22px,4vw,48px);border-radius:22px}header small{color:#bfe6f9}
h1,h2{letter-spacing:-.04em;line-height:1.15}h1{font-size:clamp(32px,5vw,55px);margin:14px 0}h2{font-size:26px;margin:8px 0}
article{margin:26px 0;background:white;border:1px solid #dbe2ef;border-radius:20px;padding:clamp(18px,3vw,36px);scroll-margin-top:20px;overflow-wrap:anywhere}
article:target{border-color:#4976ec}pre{overflow:auto;background:#111c32;color:#daf6ff;padding:19px;border-radius:12px;font-size:14px}
footer{border-top:1px solid #dbe2ef;padding-top:16px;color:#52607b;font-size:14px}
button{cursor:pointer;display:block;margin-left:auto;border:0;border-radius:6px;background:#263b60;color:white;font:inherit;padding:3px 10px}
@media(max-width:760px){.layout{display:block;padding-top:16px}nav{position:static;max-height:none;margin-bottom:24px}nav a{display:inline-block;font-size:14px}nav h2{margin-top:14px}}
@media(prefers-color-scheme:dark){body{background:#0b101b;color:#e7edff}article{background:#171f31;border-color:#33415a}small,footer,nav h2{color:#bcc9e0}}
</style></head><body><div class="layout"><nav aria-label="Packages"><strong>@ioi</strong>${nav}</nav>
<main><header><small>React Native / Developer reference</small><h1>13 independent packages</h1>
Install only what your app needs. These previews are distributed as local archives. Place the chosen .tgz in your app directory before running its install command.</header>
<p>With repository access, run <code>bun install --frozen-lockfile</code> and <code>bun run pack:all</code> to create the archives in <code>archives/</code>. Examples assume your app supplies callbacks and assets. Native bridges have mock coverage only. Test on devices before shipping.</p>
${content}</main></div><script>
function highlight(){for(const a of document.links){if(a.hash===location.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
highlight();addEventListener('hashchange',highlight);
if(navigator.clipboard)for(const pre of document.querySelectorAll('pre')){
const b=document.createElement('button');b.textContent='Copy';
b.onclick=async()=>{try{await navigator.clipboard.writeText(pre.querySelector('code').textContent);b.textContent='Copied'}catch{b.textContent='Select code manually'}setTimeout(()=>b.textContent='Copy',1800)};
pre.prepend(b)}
</script></body></html>`);
