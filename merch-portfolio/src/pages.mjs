const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Every word rises in on its own. "|" starts a new line.
const words = (text) => { let i = 0; return text.split("|").map((l) => l.trim().split(" ").map((w) => `<span class="w" style="--i:${i++}">${esc(w)}</span>`).join(" ")).join("<br>"); };
const set = (s, type) => s.widths.map((w) => `s/${s.id}-${w}.${type} ${w}w`).join(", ");
const pic = (s, alt, sizes, { eager, cls } = {}) =>
  `<picture><source type="image/avif" srcset="${set(s, "avif")}" sizes="${sizes}"><img${cls ? ` class="${cls}"` : ""} src="s/${s.id}-${s.widths[1]}.webp" srcset="${set(s, "webp")}" sizes="${sizes}" width="${s.w}" height="${s.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
const arrow = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

const head = ({ css, v, host }, { title, text, url, vars = "", cls = "", more = "" }) => `<!doctype html>
<html lang="en"${cls ? ` class="${cls}"` : ""}${vars ? ` style="${esc(vars)}"` : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta property="og:type" content="website">
<meta property="og:image" content="${host}/share.jpg">
${host ? `<link rel="canonical" href="${host}/${url}"><meta property="og:url" content="${host}/${url}">` : ""}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="icon.png"><link rel="apple-touch-icon" href="icon.png">
<link rel="preload" href="fonts/sans.woff2" as="font" type="font/woff2" crossorigin>${more}
<script>document.documentElement.classList.add("js");try{if(localStorage.theme==="light"){document.documentElement.classList.add("light");document.querySelector("[name=theme-color]").content="#e9e8e3"}}catch{}</script>
<style>${css}</style>
<script type="module" src="site.js?v=${v}"></script>
</head>`;

const mail = (S) => `mailto:${S.email}`;
const nav = (ctx, here) => `
<a class="corner" href="${here ? "./" : "#top"}">Vishal<sup>©</sup></a>
<nav class="bar" aria-label="Main">
  <a class="face" href="${here ? "./" : "#top"}" aria-label="Home"><img src="me.webp" width="54" height="54" alt="Vishal"></a>
  <span class="links"><a href="${here ? "./" : ""}#work">Work</a><a href="${here ? "./" : ""}#close">Close-ups</a><a href="${here ? "./" : ""}#about">About</a></span>
  <button class="mode" type="button" aria-label="Switch between light and dark mode"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="moon" d="M16.5 11.8A7 7 0 0 1 8.2 3.5a7 7 0 1 0 8.3 8.3z"/><g><circle cx="10" cy="10" r="3.3"/><path d="M10 2.2v1.6M10 16.2v1.6M2.2 10h1.6M16.2 10h1.6M4.5 4.5l1.1 1.1M14.4 14.4l1.1 1.1M4.5 15.5l1.1-1.1M14.4 5.6l1.1-1.1"/></g></svg></button>
  <a class="go" href="${mail(ctx.SITE)}" aria-label="Email me"><span>Email me</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v10.5H3zM3.5 5.5L10 11l6.5-5.5"/></svg></a>
</nav>`;

const contact = (ctx) => {
  const S = ctx.SITE;
  return `
<section class="end" id="contact">
  <img class="portrait" src="portrait.webp" width="700" height="700" alt="Vishal" loading="lazy" decoding="async">
  <h2 class="say">${words("Who are we|dressing next?")}</h2>
  <p class="quiet">Tell me who they are. I’ll start there.</p>
  <div class="mail"><button type="button" data-copy="${S.email}" aria-label="Copy email address"><span>${S.email}</span></button><a class="go" href="${mail(S)}">Email me</a></div>
  <a class="quiet wa" href="https://wa.me/${S.whatsapp}">or message me on WhatsApp</a>
</section>
<footer class="foot" id="about">
  <div class="me"><p>I start with who will wear it.</p>
  <p class="quiet">A bowling league and a metal band should not look like they share a designer. Each project begins with a place and its regulars. The garment, the lettering and the print method follow from them.</p>
  <p class="quiet">I’m Vishal, a freelance designer and video editor in India. I make posters, brands, merch and films for clients worldwide, and these ten concepts are my merch work.</p></div>
  <div class="cols">
    <p><b>Merch</b><span>${ctx.PROJECTS.map((p) => `<a href="${p.id}">${p.name}</a>`).join("")}</span></p>
    <p><b>More work</b>${S.links.map(([n, u]) => `<a href="${u}">${n}</a>`).join("")}</p>
    <p><b>Elsewhere</b>${S.socials.map(([n, u]) => `<a href="${u}">${n}</a>`).join("")}</p>
  </div>
  <p class="quiet note">Every project is a self-initiated concept, and the places are made up. The garment photos and the Kuro Courier manga panels were made with AI.</p>
  <p class="giant" aria-hidden="true">Vishal<sup>©</sup></p>
</footer>`;
};

export const home = (ctx) => {
  const { PROJECTS, pics, globe } = ctx, mess = PROJECTS.find((p) => p.id === "good-mess");
  return `${head(ctx, { title: "Vishal, merch design", text: "Merch for ten places that don’t exist: tees, hoodies, a football shirt and a bowling jacket. Designed by Vishal.", url: "" })}
<body id="top">
${nav(ctx)}
<main>
<section class="hero">
  <canvas class="globe" aria-hidden="true"></canvas>
  <h1><span>Vishal makes the shirt</span> <span>you never give back.</span></h1>
  <p class="tip" aria-hidden="true"></p>
</section>

<section class="wear" id="work">
  <header><h2 class="say">${words("Every regular|needs a uniform")}</h2><p class="quiet">Ten places that don’t exist, and what their crowd would wear.<span class="point"> Point at one to look closer.</span></p></header>
  <div class="run"><div class="pin"><div class="wall">${PROJECTS.map((p) => { const c = p.colors[1][1], z = "(max-width:760px) 46vw, 32vw"; return `<a href="${p.id}" aria-label="${p.name}: ${p.garment.toLowerCase()} for ${p.place.toLowerCase()}"><div class="lay" style="--c:${c};--on:${bright(c) > 140 ? "#141210" : "#fff"}${bright(p.colors[0][1]) > 140 ? `;--f:${p.colors[0][1]}d9` : bright(c) > 120 ? `;--fl:${p.colors[0][1]}d9` : ""}">${pic(pics[`${p.id}/blank`], "", z)}<img class="shade" src="s/${p.id}-shade.webp" width="240" height="300" alt="" loading="lazy" decoding="async"><i class="film"></i>${pic(pics[`${p.id}/print`], "", z, { cls: "print" })}<em>${p.print}</em></div><b>${p.name}</b><span>${p.place}</span></a>`; }).join("")}</div></div></div>
</section>

<section class="inks"><div class="pin">
  <div class="text"><h2 class="say">${words("Five inks|make one mess")}</h2><p>${mess.made}</p><a class="go thin" href="good-mess">Open Good Mess ${arrow}</a></div>
  <div class="stack" role="img" aria-label="The Good Mess print, taken apart into its five inks">${mess.colors.slice(1).map(([n, h], i) => `<div class="plate" style="--k:${i};--c:${h}"><img src="s/ink-${i + 1}.webp" width="960" height="1080" alt="" loading="lazy" decoding="async"><b>${n}</b></div>`).join("")}</div>
</div></section>

<section class="near" id="close"><div class="pin">
  <header><h2 class="say">${words("Go on, feel the ink")}</h2><p class="quiet">Puff, chrome, thread and halftone, close enough to count the stitches.</p></header>
  <div class="ring" role="group" aria-label="Close-ups of the prints"><div class="arc">${PROJECTS.map((p, i) => `<a href="${p.id}" draggable="false" style="--i:${i}">${pic(pics[`${p.id}/close`], `${p.name} print, close up`, "(max-width:760px) 80vw, 44vw")}<b>${p.name}</b><span>${p.print}</span></a>`).join("")}</div></div>
</div></section>

<section class="voices">
  <header><h2 class="say">${words("One hand,|ten accents")}</h2><p class="quiet">Every place talks in its own lettering.</p></header>
  <div>${PROJECTS.map((p) => { const [bg, ink] = p.box ?? [p.colors[0][1], p.hi]; return `<a href="${p.id}" style="background:${bg};color:${ink}" aria-label="${p.name}"><b style="font-family:'${p.face}';font-size:${p.word[1]}cqw">${p.word[0]}</b><span>${p.name}</span></a>`; }).join("")}</div>
</section>
</main>
${contact(ctx)}
<script type="application/json" id="data">${JSON.stringify({ tiles: globe.map((n) => [PROJECTS[n].id, PROJECTS[n].name]) })}</script>
</body></html>`;
};

// Accent on the dark and on the light version of each project page.
const HI = { "lost-signal": ["#FF5A1F", "#B23605"], "slow-pour": ["#F3BE72", "#33241D"], "good-mess": ["#FF6A50", "#C9321A"], "kuro-courier": ["#F23A44", "#C81722"], "lowbit-arcade": ["#E9E58A", "#2B2C2E"], "soft-riot": ["#EFE2C8", "#4A1A1E"], "marea-fc": ["#8FB0FF", "#1746C4"], hexmoor: ["#C79BF0", "#6E1FA6"], "big-catch": ["#EDE3CB", "#1F3A2A"], "moonlite-lanes": ["#EFE6D2", "#1C1B1A"] };
const bright = (h) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0);

export const projectPage = (ctx, p, next) => {
  const { pics, BOARDS } = ctx, shirt = p.colors[0][1], [dark, light] = bright(shirt) < 128 ? [shirt, p.ink] : [p.ink, shirt];
  const at = (k) => pics[`${p.id}/${k}`], label = Object.fromEntries(BOARDS);
  const fig = (k, name, sizes) => { const s = at(k); return `<figure style="--r:${(s.w / s.h).toFixed(4)}"><button type="button" data-big="s/${s.id}-${s.widths.at(-1)}" data-name="${name}" aria-label="Open ${name.toLowerCase()} larger">${pic(s, `${p.name}: ${name.toLowerCase()}`, `(max-width:760px) 92vw, ${sizes}`)}</button><figcaption>${name}</figcaption></figure>`; };
  const board = (k, sizes) => fig(k, label[k], sizes);
  return `${head(ctx, { title: `${p.name}, merch by Vishal`, text: `${p.title.replace("|", " ")}. ${p.about}`, url: p.id, cls: "brand", vars: `--d-bg:${dark};--d-ink:${light};--d-hi:${HI[p.id][0]};--l-hi:${HI[p.id][1]};--face:'${p.face}'` })}
<body id="top" data-id="${p.id}">
${nav(ctx, p)}
<main>
<section class="open">
  <div class="intro">
    <h1>${p.name}</h1>
    <p class="line">${p.title.replace("|", " ")}</p>
    <p>${p.about}</p>
    <dl><div><dt>Place</dt><dd>${p.place}</dd></div><div><dt>Garment</dt><dd>${p.garment}</dd></div><div><dt>Print</dt><dd>${p.print}</dd></div><div><dt>Type</dt><dd>${p.fonts}</dd></div><div><dt>Project</dt><dd>Self-initiated concept, 2026</dd></div></dl>
  </div>
  <figure class="press full" style="--p:100%">
    ${pic(at("blank"), `The ${p.garment.toLowerCase()} before printing`, "(max-width:760px) 100vw, 56vw", { eager: true })}
    ${pic(at("mock"), `${p.name} ${p.garment.toLowerCase()}, printed`, "(max-width:760px) 100vw, 56vw", { eager: true, cls: "ink" })}
    <i class="blade"></i><input type="range" min="0" max="100" step="0.1" value="100" aria-label="Print the design onto the garment"><figcaption>Drag to print it again</figcaption>
  </figure>
</section>
<section class="made">
  ${fig("art", "Artwork", "44vw")}
  <div><h2>${words(p.how)}</h2><p>${p.made}</p>
  <div class="inksrow">${p.colors.map(([n, h]) => `<p><i style="background:${h}"></i><b>${n}</b><span>${h}</span></p>`).join("")}</div></div>
</section>
<section class="shots"><div class="rows">
  <div class="row">${board("how-3", "94vw")}</div>
  <div class="row">${fig("close", "Close-up", "46vw")}${fig("detail", "Detail", "46vw")}</div>
  <div class="row">${board("how-1", "46vw")}${board("how-2", "46vw")}</div>
  <div class="row">${board("how-4", "46vw")}${board("how-5", "46vw")}</div>
  <div class="row">${board("how-6", "94vw")}</div>
  <div class="row">${board("overview", "94vw")}</div>
</div></section>
<a class="next" href="${next.id}" style="background:${next.colors[0][1]};color:${next.ink}"><span>Next place</span><b style="font-family:'${next.face}'">${next.name}</b><em>${next.title.replace("|", " ")}</em></a>
</main>
${contact(ctx)}
<dialog class="viewer" aria-label="Larger picture"><button type="button" class="x">Close</button><button type="button" class="prev" aria-label="Picture before">${arrow}</button><img alt=""><button type="button" class="nxt" aria-label="Picture after">${arrow}</button><p></p></dialog>
</body></html>`;
};
