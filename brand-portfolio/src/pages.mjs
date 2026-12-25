const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Every word rises in on its own. "|" starts a new line.
const words = (text) => { let i = 0; return text.split("|").map((l) => l.trim().split(" ").map((w) => `<span class="w" style="--i:${i++}">${esc(w)}</span>`).join(" ")).join("<br>"); };
const set = (dir, id, widths, type) => widths.map((w) => `${dir}/${id}-${w}.${type} ${w}w`).join(", ");
const pic = (s, sizes, { eager, cls } = {}) =>
  `<picture${cls ? ` class="${cls}"` : ""}><source type="image/avif" srcset="${set("s", s.id, s.widths, "avif")}" sizes="${sizes}"><img src="s/${s.id}-640.webp" srcset="${set("s", s.id, s.widths, "webp")}" sizes="${sizes}" width="${s.w}" height="${s.h}" alt="${esc(`${s.b.name}: ${s.label}`)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
const arrow = '<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const paint = (svg, from, to) => svg.replaceAll(new RegExp(from, "gi"), to);
// The five symbols in one colour each, small enough for the menu.
const symbol = ({ logos }, b, ink = "currentColor", cut = "var(--cut, #0a0a0a)") => {
  const art = logos[b.mark].replace("<svg ", '<svg aria-hidden="true" ');
  return { awhile: () => paint(paint(art, "#00573A", ink), "#F2F6EF", cut), ahem: () => paint(art, "#5A1FFF", ink), "still-good": () => paint(art, "#FF4B1F", ink), "mag-6": () => paint(paint(art, "#F6F2EF", ink), "#E3122D", ink), samesy: () => paint(art, "#FFF6E4", ink) }[b.id]();
};

const head = ({ css, v, host }, { title, text, url, vars = "", cls = "" }) => `<!doctype html>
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
<link rel="preload" href="fonts/sans.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js");try{if(localStorage.theme==="light"){document.documentElement.classList.add("light");document.querySelector("[name=theme-color]").content="#e9e8e3"}}catch{}</script>
<style>${css}</style>
<script type="module" src="site.js?v=${v}"></script>
</head>`;

const mail = (S) => `mailto:${S.email}`;
const nav = (ctx, here) => `
<a class="corner" href="${here ? "./" : "#top"}">Vishal Kumar<sup>©</sup></a>
<nav class="bar" aria-label="Main">
  <a class="face" href="${here ? "./" : "#top"}" aria-label="Home"><img src="me.webp" width="54" height="54" alt="Vishal Kumar"></a>
  <span class="swap">
    <span class="links"><a href="${here ? "./" : ""}#work">Work</a><a href="${here ? "./" : ""}#about">About</a></span>
    <span class="marks">${ctx.BRANDS.map((b) => `<a href="${b.id}" aria-label="${esc(b.name)}"${here === b ? ' aria-current="page"' : ""} style="--cut:var(--bar)">${symbol(ctx, b, "currentColor", "var(--cut)")}</a>`).join("")}</span>
  </span>
  <button class="mode" type="button" aria-label="Switch between light and dark mode"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="moon" d="M16.500 11.800A7 7 0 0 1 8.200 3.500a7 7 0 1 0 8.300 8.300z"/><g><circle cx="10" cy="10" r="3.300"/><path d="M10 2.200v1.600M10 16.200v1.600M2.200 10h1.600M16.200 10h1.600M4.500 4.500l1.100 1.100M14.400 14.400l1.100 1.100M4.500 15.500l1.100-1.100M14.400 5.600l1.100-1.100"/></g></svg></button>
  <a class="go" href="${mail(ctx.SITE)}" aria-label="Email me"><span>Email me</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14v10.500H3zM3.500 5.500L10 11l6.500-5.500"/></svg></a>
</nav>`;

const contact = (ctx, small) => {
  const S = ctx.SITE;
  return `
<section class="end" id="contact">
  ${small ? "" : '<canvas class="stones" aria-hidden="true"></canvas>'}
  <div class="ask">
    <p class="quiet">Let’s find it, then draw it</p>
    <h2 class="say">${words("Have a business that|needs one good idea?")}</h2>
    <div class="mail"><button type="button" data-copy="${S.email}" aria-label="Copy email address"><span>${S.email}</span></button><a class="go" href="${mail(S)}">Email me</a></div>
    <a class="quiet wa" href="https://wa.me/${S.whatsapp}">or message me on WhatsApp</a>
  </div>
</section>
<footer class="foot" id="about">
  <div class="me">
    <img src="portrait.webp" width="700" height="700" alt="Vishal Kumar" loading="lazy" decoding="async">
    <div><p>I look for the one thing only this brand can say.</p>
    <p class="quiet">I’m Vishal Kumar, a freelance designer and video editor in India. I make posters, brands, merch and films for clients worldwide, and these five concepts are my brand identity work.</p></div>
  </div>
  <div class="cols">
    <p><b>Brands</b>${ctx.BRANDS.map((b) => `<a href="${b.id}">${b.name}</a>`).join("")}</p>
    <p><b>More work</b>${S.links.map(([n, u]) => `<a href="${u}">${n}</a>`).join("")}</p>
    <p><b>Elsewhere</b>${S.socials.map(([n, u]) => `<a href="${u}">${n}</a>`).join("")}</p>
  </div>
  <p class="quiet note">Every project here is a self-initiated concept. The companies, people and prices are made up. Photos from Pexels, edited. Product scenes are 3D renders.</p>
  <p class="giant" aria-hidden="true">Vishal Kumar<sup>©</sup></p>
</footer>`;
};

export const home = (ctx) => {
  const { SITE, BRANDS, all } = ctx;
  const get = (id) => all.find((s) => s.id === id) ?? (() => { throw new Error(`no ${id}`); })();
  const [awhile, ahem] = BRANDS;
  const tile = (n, id, sizes = "18vw") => { const s = get(id); return `<a class="tile t${n}" href="${s.b.id}" style="--r:${(s.w / s.h).toFixed(4)}" data-depth="${[0, 0.5, 0.35, 0.3, 0, 0.7, 0.4, 0.8, 0.6, 0.5][n]}">${pic(s, `(max-width:760px) 34vw, ${sizes}`)}</a>`; };
  const rows = (b, o = {}) => gallery(b, all, o);
  const cards = ["awhile-tins-and-cup", "ahem-symbol-3d", "still-good-toaster-with-tag", "mag-6-tickets-and-wristband", "samesy-two-cups", "awhile-lids", "ahem-business-cards", "still-good-repair-tags", "mag-6-night-sky", "samesy-stacked-mugs"].map(get);
  return `${head(ctx, { title: "Vishal Kumar, brand identity", text: "Five brands, one idea each. Brand identity by Vishal Kumar: Awhile, Ahem, Still Good, Mag 6 and samesy.", url: "" })}
<body id="top">
<div class="sheet" aria-hidden="true"><p class="name">Vishal Kumar<sup>©</sup></p><i>0%</i></div>
${nav(ctx)}
<a class="hint" href="#work"><span>Scroll to explore</span><b>${arrow}</b></a>
<main>
<section class="hero"><div class="pin">
  <canvas class="swirl" aria-hidden="true"></canvas>
  <div class="title"><h1 class="name">Vishal Kumar<sup>©</sup></h1>
  <p>Brand identity for <span class="pill" data-words="slow tea|late invoices|old toasters|dark skies|the same coffee"><b>slow tea</b></span></p></div>
</div></section>

<section class="field" id="work"><div class="pin">
  ${tile(1, "still-good-uniform")}${tile(2, "mag-6-poster")}
  <a class="tile t3 quote" href="awhile" data-depth="0.3"><q>We open at eight. The kettle takes a little longer.</q><i>${symbol(ctx, awhile, "currentColor", "var(--card)")}</i></a>
  ${tile(4, "awhile-pouring-tea", "24vw")}${tile(5, "ahem-symbol-3d")}${tile(6, "samesy-cup-queue")}${tile(7, "still-good-steel-symbol")}${tile(8, "mag-6-window-sign")}${tile(9, "samesy-carrier-bag")}
  <div class="menu" aria-hidden="true"><span>Two leaves</span><span>Two hands</span><span>One dial</span><span class="on">Put it with the rest</span><i></i></div>
  <div class="mid a"><h2 class="say">${words("Five brands,|one idea each")}</h2><p>Each one starts from <span class="pill" data-words="a tea sprout|a small cough|two spanners|an open eye|a stacked mug"><b>a tea sprout</b></span></p></div>
  <div class="mid b"><h2 class="say">${words("Everything else|follows from it")}</h2><p class="chips"><span>Logo</span><span>Colour</span><span>Type</span><span>Words</span></p></div>
</div></section>

<section class="set">
  <h2 class="say">${words("Make the wait|the best part")}</h2>
  <p class="quiet lead">${awhile.about}</p>
  <div class="board">
    <header><h3>Awhile</h3><p class="quiet">Loose leaf tea, self-initiated concept</p><i class="stamp" style="--cut:#F2F6EF;color:#00573A">${symbol(ctx, awhile, "#00573A", "#F2F6EF")}</i><a class="go plain" href="awhile">Open project</a></header>
    ${rows(awhile, { slot: { "pouring-tea": "fly-b1", "white-peony-tin": "fly-a2" } })}
  </div>
</section>

<section class="tags">
  <figure class="scan" data-slot="fly-b2" style="--r:${(1080 / 1166).toFixed(4)}">${pic(get("awhile-white-peony-tin"), "(max-width:760px) 88vw, 34vw")}<i class="beam"></i>
    <b style="left:62%;top:42%">The dial</b><b style="left:-9%;top:55%">The name</b><b style="left:70%;top:62%">Time and water</b><b style="left:8%;top:75%">The brand</b>
    <span class="dots">${awhile.colors.map((c) => `<i style="background:${c[1]}"></i>`).join("")}</span></figure>
  <div><h2 class="say">${words("One tin,|four facts")}</h2>
  <dl><div><dt>The dial</dt><dd>Brewing time as a picture, readable before you find your glasses.</dd></div><div><dt>The name</dt><dd>In Young Serif, always on one line.</dd></div><div><dt>Time and water</dt><dd>The only two numbers you need, side by side.</dd></div><div><dt>The brand</dt><dd>Last, because the tea matters more on the shelf.</dd></div></dl></div>
</section>

<section class="find">
  <div class="text"><h2 class="say">${words("Search all|fifty mockups")}</h2><p class="quiet">Shops, screens, packaging, print. Type a word and the matching designs come forward.</p></div>
  <div class="cloud">
    <label><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.500"/><path d="M10.500 10.500L14 14"/></svg><input type="search" autocomplete="off" spellcheck="false" aria-label="Search the designs" placeholder="Try poster"><kbd>/</kbd></label>
    <div class="hits" aria-live="polite">${all.map((s) => `<a href="${s.b.id}#${s.file}" data-k="${esc(`${s.b.name} ${s.b.kind} ${s.label} ${s.tags}`.toLowerCase())}" style="--r:${(s.w / s.h).toFixed(4)}" hidden>${pic(s, "(max-width:760px) 44vw, 20vw")}</a>`).join("")}</div>
    <p class="none quiet" hidden>Nothing for that word. Try cup, tag or stars.</p>
  </div>
</section>

<section class="world">
  <canvas class="stars" aria-hidden="true"></canvas>
  <div class="over"><h2 class="say">${words("Welcome to|their world")}</h2><p class="quiet">Five made-up companies with real rules: how the logo is drawn, what the colours do, how each one talks.</p></div>
  <p class="drag quiet" aria-hidden="true">Drag to explore</p>
  <div class="wave" role="group" aria-label="The five brands">${cards.map((s, i) => `<a href="${s.b.id}" draggable="false"${i > 4 ? ' tabindex="-1" aria-hidden="true"' : ""}>${pic(s, "(max-width:760px) 52vw, 20vw")}<b>${s.b.name}</b><span>${s.b.kind}</span></a>`).join("")}</div>
</section>

<section class="screens">
  <div class="text"><h2 class="say">${words("Polite on|every screen")}</h2><p class="quiet">Ahem asks for the money so you don’t have to. You pick the tone, the app writes the message.</p><a class="go thin" href="ahem">Open Ahem ${arrow}</a></div>
  <div class="gear">
    <figure class="browser"><p><i></i><i></i><i></i></p><picture><source type="image/avif" srcset="s/ahem-web.avif"><img src="s/ahem-web.webp" width="1058" height="652" alt="The Ahem website: Someone had to say it." loading="lazy" decoding="async"></picture></figure>
    <figure class="phone">${[1, 2, 3, 4].map((n) => pic(get(`ahem-app-screen-${n}`), "(max-width:760px) 42vw, 17vw")).join("")}</figure>
  </div>
</section>

<section class="five"><p class="quiet">Five original symbols, one idea in each</p>
  <div>${BRANDS.map((b) => `<a href="${b.id}" style="--hot:${b.panel === b.bg ? "#E3122D" : b.panel};--hotink:${b.id === "still-good" ? "#12100F" : b.ink}"><i>${symbol(ctx, b, "currentColor", "var(--cut)")}</i><b>${b.name}</b><span>${b.logo}</span></a>`).join("")}</div>
</section>
</main>
${contact(ctx)}
<div class="flyer" aria-hidden="true"></div>
<script type="application/json" id="data">${JSON.stringify({ swirl: ctx.swirl, stones: Object.fromEntries(BRANDS.map((b) => [b.id, [...ctx.logos[b.mark].matchAll(/ d="([^"]+)"/g)].map((m) => m[1])])) })}</script>
</body></html>`;
};

// Rows of whole, uncropped pictures. Each row shares one height, so every gap is the same.
const gallery = (b, all, { slot = {}, ids } = {}) => {
  let html = '<div class="row">';
  for (const s of b.shots) {
    if (s === "/") { html += '</div><div class="row">'; continue; }
    const m = all.find((x) => x.b === b && x.file === s[0]);
    html += `<figure${ids ? ` id="${m.file}"` : ""}${slot[m.file] ? ` data-slot="${slot[m.file]}"` : ""} style="--r:${(m.w / m.h).toFixed(4)}">${pic(m, ids ? "(max-width:760px) 92vw, 60vw" : "(max-width:760px) 88vw, 44vw")}${ids ? `<figcaption>${esc(m.label)}</figcaption>` : ""}</figure>`;
  }
  return `<div class="rows">${html}</div></div>`;
};

// --- the part of each project page where the logo idea can be played with ------------
const leaf = (len, w) => `M0 -10C${-w} ${-10 - len * 0.26} ${-w} ${-10 - len * 0.62} 0 ${-10 - len}C${w} ${-10 - len * 0.62} ${w} ${-10 - len * 0.26} 0 -10Z`;
const play = {
  awhile: () => {
    const teas = [["Sencha", 2, "75°C"], ["White Peony", 3, "80°C"], ["Assam", 4, "100°C"], ["Rooibos", 6, "100°C"], ["Hibiscus", 8, "100°C"]];
    return { title: "The long leaf points|to the minutes", text: "On packs the short leaf stays at twelve. The long one moves to the minute, where the same number sits on a clock.",
      art: `<svg viewBox="-104 -104 208 208" role="img" aria-label="The Awhile dial"><circle r="100" fill="#C9F26B"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-1.700" y="-90" width="3.400" height="${i % 3 ? 7 : 12}" rx="1.700" fill="#00573A" transform="rotate(${i * 30})"/>`).join("")}<path d="${leaf(34, 13)}" fill="#00573A"/><path class="hand" d="${leaf(60, 18)}" fill="#00573A"/></svg><p class="read"><b>2</b> minutes at <span>75°C</span></p>`,
      keys: teas.map(([n, m, t]) => `<button type="button" data-v="${m}" data-t="${t}">${n}</button>`).join("") };
  },
  ahem: ({ logos }) => {
    const d = [...logos["ahem-logo-paper"].matchAll(/<path[^>]+>/g)].map((m) => m[0]);
    const tone = [["Due today", ",", "Just a note that invoice 041 is due today."], ["7 days late", ".", "Invoice 041 was due last Tuesday."], ["14 days late", "?", "Is something holding up invoice 041?"], ["30 days late", "!", "Invoice 041 is a month late. Please pay it today."], ["Paid", ".", "Thank you. That’s everything."]];
    return { title: "It clears its throat|a bit louder each time", text: "The ending gets louder with time. When the money lands, the logo drops two letters and breathes out.",
      art: `<svg viewBox="0 -240 3260 1080" role="img" aria-label="The Ahem logo">${d.slice(0, 2).join("")}<g class="em">${d.slice(2).join("")}</g><text class="mark" x="2790" y="600">,</text></svg><p class="read bubble">Just a note that invoice 041 is due today.</p>`,
      keys: tone.map(([n, p, m]) => `<button type="button" data-p="${p}" data-m="${esc(m)}">${n}</button>`).join("") };
  },
  "still-good": ({ logos }) => {
    const d = logos["still-good-symbol-orange"].match(/ d="([^"]+)"/)[1];
    return { title: "The logo was already|in the toolbox", text: "One open spanner, a second turned over, and an S. The jaws lean 15 degrees, the way real open spanners do.",
      art: `<svg viewBox="-150 -112 300 224" role="img" aria-label="Two spanner heads joining into an S"><defs><clipPath id="top"><path d="M-130 -130H130V0H-130Z"/></clipPath></defs><g class="one"><path d="${d}" clip-path="url(#top)"/><path class="cap" d="M-42.350 0A60 60 0 0 0 42.350 0Z"/></g><g class="two"><path d="${d}" clip-path="url(#top)"/><path class="cap" d="M-42.350 0A60 60 0 0 0 42.350 0Z"/></g></svg>`,
      keys: `<label>One spanner<input type="range" min="0" max="100" value="0" aria-label="Turn the second spanner">Still Good</label>` };
  },
  "mag-6": () => ({ title: "The pupil opens|as the night does", text: "Magnitude 6 is about the faintest star you can see without a telescope. The pupil has six sizes, one for each stage of the evening.",
    art: `<canvas class="sky" aria-hidden="true"></canvas><svg viewBox="26 6 156 202" role="img" aria-label="The Mag 6 symbol"><g fill="#F6F2EF"><path fill-rule="evenodd" d="M34 130a70 70 0 1 0 140 0a70 70 0 1 0 -140 0ZM55 130a49 49 0 1 1 98 0a49 49 0 1 1 -98 0Z"/><path d="M34 130A118 118 0 0 1 129.480 14.170A97 97 0 0 0 70.010 73.430L43 130Z"/></g><circle class="pupil" cx="104" cy="130" r="40" fill="#E3122D"/></svg><p class="read"><b>Dusk</b> <span>The town is still lit</span></p>`,
    keys: `<label>Dusk<input type="range" min="0" max="5" step="0.01" value="0" aria-label="Time of night" data-steps="${esc(JSON.stringify([["Dusk", "The town is still lit"], ["18:00", "Shop signs go off"], ["19:00", "Homes close curtains"], ["20:00", "Red torches only"], ["21:00", "Almost nothing left on"], ["Dark", "Eyes fully open"]]))}">Dark</label>` }),
  samesy: ({ logos }) => ({ title: "One mug, then|the same again", text: "The logo is a mug, repeated and turned round. Flip it over and it stays the same.",
    art: `${logos["samesy-symbol-milk"].replace("<svg ", '<svg class="flip" role="img" aria-label="The samesy symbol" ')}<p class="read" aria-live="polite">Same.</p>`,
    keys: '<button type="button" class="turn">Turn it over</button>' }),
};

export const brandPage = (ctx, b, next) => {
  const { all, logos } = ctx, p = play[b.id](ctx), hero = all.find((s) => s.b === b && s.file === b.hero);
  const word = (x) => logos[x.word].replace("<svg ", `<svg role="img" aria-label="${esc(x.name)}" `);
  return `${head(ctx, { title: `${b.name}, brand identity by Vishal Kumar`, text: `${b.says}. ${b.about}`, url: b.id, cls: "brand", vars: `--d-bg:${b.bg};--d-ink:${b.ink};--d-hi:${b.accent};--d-on:${b.on};--l-hi:${b.day};--l-on:${b.dayOn};--panel:${b.panel};--face:'${b.font}';--fw:${b.weight}` })}
<body id="top" data-brand="${b.id}">
${nav(ctx, b)}
<main>
<section class="open">
  <h1 class="word">${word(b)}</h1>
  <p class="line">${b.says}.</p>
  <div class="facts"><p>${b.about}</p><p class="quiet">${b.kind}<br>${b.work}<br>Self-initiated concept, 2026</p></div>
  <figure style="--r:${(hero.w / hero.h).toFixed(4)}">${pic(hero, "100vw", { eager: true })}</figure>
</section>
<section class="play" data-play="${b.id}">
  <div><h2>${words(p.title)}</h2><p>${p.text}</p></div>
  <div class="art">${p.art}</div>
  <div class="keys">${p.keys}</div>
</section>
<section class="shots">${gallery(b, all, { ids: true })}</section>
<section class="voice">${b.voice.map(([q, w]) => `<blockquote><p>${esc(q)}</p><cite>${esc(w)}</cite></blockquote>`).join("")}</section>
<section class="kit">
  <div class="cols4">${b.colors.map(([n, h, i]) => `<p style="background:${h};color:${i}"><b>${n}</b><span>${h.toUpperCase()}</span></p>`).join("")}</div>
  <div class="type"><p class="aa" aria-hidden="true">Aa</p><div><h3>${b.type[0]}</h3><p>${b.type[1]}</p></div></div>
</section>
<section class="book">
  <h2>${words(`All ${b.pages} pages`)}</h2>
  <p>The full project, from the research to the last mockup. Open any page to read it.</p>
  <div class="pages">${Array.from({ length: b.pages }, (_, i) => { const n = String(i + 1).padStart(2, "0"); return `<button type="button" data-page="${n}" aria-label="Open page ${i + 1}"><picture><source type="image/avif" srcset="p/${b.id}-${n}-520.avif"><img src="p/${b.id}-${n}-520.webp" width="520" height="293" alt="" loading="lazy" decoding="async"></picture></button>`; }).join("")}</div>
</section>
<section class="ahead"><p>Next, I would test</p><h2>${words(b.test)}</h2></section>
<a class="next" href="${next.id}" style="--bg:${next.bg};--ink:${next.ink}"><span>Next brand</span>${word(next)}<em>${next.says}</em></a>
</main>
${contact(ctx, true)}
<dialog class="viewer" aria-label="Project page"><button type="button" class="x" aria-label="Close">Close</button><button type="button" class="prev" aria-label="Page before">${arrow}</button><img alt=""><button type="button" class="nxt" aria-label="Page after">${arrow}</button><p></p></dialog>
</body></html>`;
};
