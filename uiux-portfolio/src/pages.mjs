const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Every word rises in on its own. "|" starts a new line, *stars* mark the quiet grey words.
const words = (text) => {
  let i = 0, soft = false;
  return text.split("|").map((line) => line.trim().split(" ").map((w) => {
    if (w.startsWith("*")) { soft = true; w = w.slice(1); }
    const end = w.endsWith("*"); if (end) w = w.slice(0, -1);
    const html = `<span class="w${soft ? " soft" : ""}" style="--i:${i++}">${esc(w)}</span>`;
    if (end) soft = false;
    return html;
  }).join(" ")).join("<br>");
};
const vars = (p) => `--bg:${p.bg};--ink:${p.ink};--accent:${p.accent};--on:${p.on};--tag:${p.tag};--font:'${p.font}'`;
const set = (dir, id, widths, type) => widths.map((w) => `${dir}/${id}-${w}.${type} ${w}w`).join(", ");
const screen = (s, sizes, { eager = false, alt } = {}) =>
  `<picture><source type="image/avif" srcset="${set("s", s.id, s.widths, "avif")}" sizes="${sizes}"><img src="s/${s.id}-${s.widths[1]}.webp" srcset="${set("s", s.id, s.widths, "webp")}" sizes="${sizes}" width="${s.w}" height="${s.h}" alt="${esc(alt ?? s.label)}"${eager ? "" : ' loading="lazy"'} decoding="async"></picture>`;
const find = (p, name) => {
  const s = p.screens.find((x) => x.file === name) ?? p.screens.find((x) => x.file === `phone ${name}`) ?? p.screens.find((x) => x.file === `desk ${name}`) ?? p.screens.find((x) => x.label === name);
  if (!s) throw new Error(`${p.name} has no screen called ${name}`);
  return s;
};
const device = (p, s, sizes, o) => `<figure class="${s.kind}">${screen(s, sizes, { alt: `${p.name}, ${s.label}`, ...o })}</figure>`;
const arrow = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const ICONS = {
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 14.2c.6.8 4.8 1 4.8-1 0-2.200-4.600-1.100-4.600-3.200 0-1.800 3.800-1.800 4.500-.6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
  chair: '<path d="M7 12V5h10v7M5 12h14v4H5zM7 16v4M17 16v4"/>',
  heart: '<path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
  type: '<path d="M5 19L11 5l6 14M7.200 14h7.600"/>',
  hand: '<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11l5 1.200c1.600.4 2.300 1.500 2 3l-1 5H10l-4-5.500c-.8-1.200.6-2.500 1.700-1.600z"/>',
  layers: '<path d="M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  ruler: '<path d="M4 15L15 4l5 5L9 20zM8 11l2 2M11 8l2 2M14 5l2 2"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
};
const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

const head = ({ css, v, host }, { title, text, url }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(text)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(text)}">
<meta name="twitter:card" content="summary_large_image">
${host ? `<link rel="canonical" href="${host}/${url}">\n<meta property="og:url" content="${host}/${url}">\n<meta property="og:image" content="${host}/share.jpg">` : ""}
<meta name="theme-color" content="#fafafa">
<link rel="icon" href="icon.png" type="image/png">
<link rel="preload" href="fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="site.js?v=${v}">
<script>{const r=document.documentElement;r.className="js";try{if(localStorage.theme==="dark"){r.classList.add("night");document.querySelector("[name=theme-color]").content="#151516"}}catch{}}</script>
<style>${css}</style>
</head>`;
const nav = (SITE, home) => `<header class="nav">
<a class="who" href="${home ? "#top" : "./"}"><img src="me.webp" width="108" height="108" alt=""><b>${SITE.name}</b></a>
<nav aria-label="Main"><a href="${home ? "" : "./"}#work">Work</a><a href="${home ? "" : "./"}#screens">Screens</a><a href="${home ? "" : "./"}#systems">Systems</a><a href="${home ? "" : "./"}#contact">Contact</a></nav>
<div class="tools"><button class="mode" type="button" aria-label="Switch between light and dark mode"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="moon" d="M16.500 11.800A7 7 0 0 1 8.200 3.500a7 7 0 1 0 8.300 8.300z"/><g><circle cx="10" cy="10" r="3.300"/><path d="M10 2.200v1.600M10 16.200v1.600M2.200 10h1.600M16.200 10h1.600M4.500 4.500l1.100 1.100M14.400 14.400l1.100 1.100M4.500 15.500l1.100-1.100M14.400 5.600l1.100-1.100"/></g></svg></button><a class="pill dark" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi Vishal, I saw your UI and UX portfolio. ")}" target="_blank" rel="noopener">Start a project</a></div>
</header>`;
const footer = (SITE, PROJECTS) => `<footer class="foot"><div>
<p class="h4">Every product here starts with a question.</p>
<p>Bring me one people keep asking, and I’ll design the answer.</p>
</div>
<nav aria-label="Projects">${PROJECTS.map((p) => `<a href="${p.id}">${p.name}</a>`).join("")}</nav>
<nav aria-label="Other portfolios"><a href="${SITE.graphic}">Graphic design</a><a href="${SITE.brand}">Brand design</a><a href="${SITE.merch}">Merch design</a><a href="${SITE.film}">Film and motion</a></nav>
<nav aria-label="Contact"><a href="mailto:${SITE.email}">Email</a><a href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>${SITE.socials.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</nav>
<small>All five projects are self-initiated concepts. The people, companies and figures in them are made up. Photos from Pexels.</small>
</footer>`;

export const home = (ctx) => {
  const { SITE, PROJECTS, cards, all, v, TILE, COLS } = ctx;
  const by = Object.fromEntries(PROJECTS.map((p) => [p.id, p]));
  const tag = (scene, card, text, p, side) => `<span class="tag" data-scene="${scene}" data-card="${card}" data-side="${side}" style="--tag:${p.tag}">${esc(text)}</span>`;
  const show = { lull: ["Payment received", "Home", "Your cover"], tidewater: ["3 Movement"], perch: ["desk 3 Product", "6 Space check"], bedside: ["03 Say what is wrong", "05 Say hello", "06 Doctor profile"], longshade: ["desk Planner", "10 Driving"] };
  const cover = { lull: ["Home", "Your cover"], tidewater: ["9 Renewals", "4 Churn"], perch: ["3 Chairs that fit", "6 Space check"], bedside: ["01 Welcome", "06 Doctor profile"], longshade: ["desk Home"] };
  const workCard = (p) => `<a class="job" href="${p.id}" style="${vars(p)}">
<div class="shot ${cover[p.id].length > 1 ? "two" : "one"}">${cover[p.id].map((n) => { const s = find(p, n); return device(p, s, s.kind === "phone" ? "(max-width:760px) 38vw, 16vw" : "(max-width:760px) 86vw, 40vw"); }).join("")}</div>
<div class="about"><h3>${esc(p.question)}</h3><p>${esc(p.lead)}</p><p class="meta"><span>${p.name}, ${p.kind.toLowerCase()}</span><span class="pill">See the case ${arrow}</span></p></div></a>`;
  const order = ["bedside", "lull", "tidewater", "longshade", "perch"];
  return `${head(ctx, { title: "Vishal Kumar, UI and UX designer", text: "Five products, 80 screens. Each one starts with a question people already have.", url: "" })}
<body id="top">
<a class="skip" href="#work">Skip to the work</a>
${nav(SITE, true)}
<main>
<section class="film" aria-label="Introduction"><div class="stage">
<div class="scene s0" data-n="0"><h1>${words("Five questions,|five straight answers.")}</h1><div class="under"><p>${words("I’m Vishal Kumar. I design apps and websites|around the one thing people came to find out.")}</p><p class="go"><a class="pill dark" href="#work">See the work</a><a class="pill" href="#contact">Say hello</a></p></div></div>
<div class="scene s1" data-n="1"><h2>${words("I start with|the question people|*already have.*")}</h2><p>${words("Someone opens a finance app to find out whether they will be fine. They visit a chair shop wondering if it will fit.")}</p></div>
<div class="scene s2" data-n="2"><h2>${words("Each project picks one question|and lets the answer *shape*|*the whole product.*")}</h2></div>
<div class="scene s3" data-n="3"><h2>${words("Five products,|five design systems.")}</h2><p>${words("Finance, analytics, shopping, health and travel. Each has its own type, color and pace.")}</p><p class="go"><a class="pill dark" href="#systems">See the systems</a></p></div>
<div class="folder" aria-hidden="true"><b>Selected screens</b><i></i></div>
<div class="cards">${cards.map((c, i) => `<a class="card" href="${c.p.id}" aria-label="${c.p.name}, ${c.p.kind.toLowerCase()}"><picture><source type="image/avif" srcset="${set("c", c.id, [360, 720], "avif")}" sizes="(max-width:760px) 40vw, 260px"><img src="c/${c.id}-360.webp" srcset="${set("c", c.id, [360, 720], "webp")}" sizes="(max-width:760px) 40vw, 260px" width="720" height="900" alt="" decoding="async"${i ? "" : ' fetchpriority="high"'}></picture></a>`).join("")}</div>
${tag(0, 0, "Will it fit?", by.perch, "l")}${tag(0, 7, "38 km ahead", by.longshade, "r")}${tag(1, 0, "12 cm to spare", by.perch, "l")}${tag(1, 3, "$27,600 left", by.tidewater, "r")}${tag(2, 1, "59 days", by.lull, "l")}${tag(2, 6, "Dr. Amara Cole", by.bedside, "r")}
</div></section>

<section class="feature wide" aria-roledescription="carousel" aria-label="The five projects">
<div class="slides">${["bedside", "lull", "perch", "longshade", "tidewater"].map((id, i) => { const p = by[id]; return `<article class="slide${i ? "" : " on"}"${i ? " inert" : ""} style="${vars(p)}" aria-label="${p.name}"><div><h2>${esc(p.title)}</h2><p>${esc(p.lead)}</p><a class="pill${p.ink > "#c" ? "" : " dark"}" href="${p.id}">Open ${p.name}</a></div><div class="set n${show[id].length}">${show[id].map((n) => { const s = find(p, n); return device(p, s, s.kind === "phone" ? "(max-width:760px) 44vw, 19vw" : "(max-width:760px) 90vw, 52vw"); }).join("")}</div></article>`; }).join("")}</div>
<div class="pick">${["bedside", "lull", "perch", "longshade", "tidewater"].map((id, i) => `<button type="button" aria-label="${by[id].name}" aria-pressed="${!i}" style="--c:${id === "lull" ? by[id].accent : id === "tidewater" ? by[id].accent : by[id].bg}"></button>`).join("")}</div>
<div class="turn"><button type="button" data-by="-1" aria-label="Previous project">${arrow}</button><button type="button" data-by="1" aria-label="Next project">${arrow}</button></div>
</section>

<section class="waves" id="screens" data-tile="${TILE}" data-cols="${COLS}" data-count="${all.length}">
<div class="wave" aria-hidden="true"></div>
<div class="say" data-see><h2>${words("80 screens|across five products")}</h2><p>${words("56 for the phone, 24 for the big screen.")}</p></div>
<div class="wave" aria-hidden="true"></div></section>

<section class="work wide" id="work">
<div class="col"><div class="intro" data-see><h2>${words("What people ask, and what each product *says back*")}</h2></div>${workCard(by[order[0]])}${workCard(by[order[2]])}</div>
<div class="col">${workCard(by[order[1]])}${workCard(by[order[3]])}${workCard(by[order[4]])}</div>
</section>

<section class="systems wide" id="systems"><div data-see><h2>${words("One designer,|five voices")}</h2><p>${words("Every project has its own design system, with type, color and parts made for the job.")}</p></div>
<ul>${PROJECTS.map((p) => `<li style="${vars(p)}"><a href="${p.id}#system"><span>${p.name}</span><b>Aa</b><span>${p.font}</span><i>${p.colours.map((c) => `<u style="background:${c}"></u>`).join("")}</i><em>${esc(p.button)}</em></a></li>`).join("")}</ul></section>

<section class="band wide" aria-label="Questions these products answer">
<div class="run"><p>${[0, 1].map((k) => `<span${k ? ' aria-hidden="true"' : ""}>${cards.slice(0, 5).map((c, i) => `${esc(PROJECTS[i].question)} <img src="c/${cards.find((x) => x.p === PROJECTS[i]).id}-360.webp" width="72" height="90" alt="" loading="lazy">`).join(" ")} </span>`).join("")}</p></div>
<div class="balls" aria-hidden="true">${Object.keys(ICONS).map((n) => `<span>${icon(n)}</span>`).join("")}</div></section>

<section class="ends wide" id="contact">
<div class="end me"><img src="portrait.webp" width="1200" height="1500" alt="Vishal Kumar" loading="lazy"><div><h2>Have a question people keep asking?</h2><p>Let’s design the answer.</p><p class="go"><a class="pill" href="https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi Vishal, I saw your UI and UX portfolio. ")}" target="_blank" rel="noopener">WhatsApp</a><a class="pill clear" href="mailto:${SITE.email}">${SITE.email}</a></p></div></div>
<div class="end more"><div class="posters" aria-hidden="true">${ctx.posters.map((n) => `<img src="c/${n}.webp" width="480" height="600" alt="" loading="lazy">`).join("")}</div><h2>I also make posters, brands, merch and films</h2><p>The same person can design the product, its launch poster and the video that explains it.</p><p class="go"><a class="pill dark" href="${SITE.graphic}">Graphic design</a><a class="pill" href="${SITE.brand}">Brand design</a><a class="pill" href="${SITE.merch}">Merch design</a><a class="pill" href="${SITE.film}">Film and motion</a></p></div>
</section>
</main>
${footer(SITE, PROJECTS)}
<script type="module" src="site.js?v=${v}"></script>
</body></html>`;
};

export const casePage = (ctx, p, next) => {
  const { SITE, PROJECTS, v } = ctx;
  const phones = p.screens.filter((s) => s.kind === "phone"), desks = p.screens.filter((s) => s.kind === "desk");
  const hero = { lull: ["Lock screen", "Home", "Your cover"], tidewater: ["3 Movement"], perch: ["desk 1 Home", "4 Product"], bedside: ["01 Welcome", "05 Say hello", "06 Doctor profile"], longshade: ["desk Home", "10 Driving"] }[p.id];
  const shotSizes = (s) => (s.kind === "phone" ? "(max-width:760px) 44vw, 22vw" : "(max-width:760px) 92vw, 60vw");
  const thumbs = (list, kind) => list.length ? `<div class="all ${kind}">${list.map((s) => `<button type="button" data-id="${s.id}" data-w="${s.widths.at(-1)}" data-kind="${s.kind}">${screen(s, kind === "phones" ? "(max-width:760px) 45vw, 17vw" : "(max-width:760px) 92vw, 30vw", { alt: "" })}<span>${esc(s.label)}</span></button>`).join("")}</div>` : "";
  return `${head(ctx, { title: `${p.name}, ${p.kind.toLowerCase()} by Vishal Kumar`, text: p.lead, url: p.id })}
<body class="case" style="${vars(p)}">
<a class="skip" href="#story">Skip to the case study</a>
${nav(SITE, false)}
<main>
<section class="open wide on"><div><p>${p.name}, ${p.kind.toLowerCase()}</p><h1>${words(p.title)}</h1><p class="lead">${esc(p.lead)}</p></div><div class="set n${hero.length}">${hero.map((n) => { const s = find(p, n); return device(p, s, shotSizes(s), { eager: true }); }).join("")}</div></section>
<section class="facts wide"><p><span>My part</span>${p.part}</p><p><span>Scope</span>${p.scope}, one design system</p><p><span>Type</span>Self-initiated concept</p></section>
<section class="why wide" id="story" data-see><h2>${words(p.problem[0])}</h2><p>${esc(p.problem[1])}</p></section>
<section class="ask wide" data-see><p>${esc(p.question)}</p><strong>${words(p.answer)}</strong></section>
${p.parts.map(([t, d, names], i) => { const list = names.map((n) => find(p, n)); return `<section class="part wide ${i % 2 ? "flip" : ""} ${list[0].kind}s"><div data-see><h2>${words(t)}</h2><p>${esc(d)}</p></div><div class="set n${list.length}">${list.map((s) => device(p, s, shotSizes(s))).join("")}</div></section>`; }).join("\n")}
<section class="every wide" id="all"><h2>All ${p.screens.length} screens</h2>${thumbs(desks, "desks")}${thumbs(phones, "phones")}</section>
<section class="system wide" id="system"><div class="aa"><b>Aa</b><span>${p.font}</span></div><ul>${p.colours.map((c) => `<li style="background:${c}"><span>${c}</span></li>`).join("")}</ul><div class="btn"><em>${esc(p.button)}</em></div></section>
<section class="tests wide"><h2>What I would test next</h2><div><p>This is a concept, so nothing here has been tested with real users. These are the first things I would check.</p><ol>${p.tests.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></div></section>
<a class="next wide" href="${next.id}" style="${vars(next)}"><span>Next: ${next.name}</span><strong>${esc(next.question)}</strong>${arrow}</a>
</main>
${footer(SITE, PROJECTS)}
<dialog class="view" aria-label="Screen"><div class="frame"><img alt=""></div><p></p><button type="button" data-by="-1" aria-label="Previous screen">${arrow}</button><button type="button" data-by="1" aria-label="Next screen">${arrow}</button><button type="button" class="shut" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></dialog>
<script type="module" src="site.js?v=${v}"></script>
</body></html>`;
};
