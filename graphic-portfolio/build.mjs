// Builds the site into dist/. `--serve` also serves it on port 3100.
import { mkdir, writeFile, copyFile, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { build } from "esbuild";
import { SITE, CLIENTS, PIECES, SECTIONS, RIBBON, STORIES, FIRST, QUOTES } from "./src/work.mjs";

const root = import.meta.dirname;
const out = path.join(root, "dist");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const PAGE = "#ecebe6";

// --- checks: every design is in its section once ---
const placed = SECTIONS.flatMap((f) => f.pieces);
const ids = new Set(PIECES.map((p) => p.id));
const problems = [
  ...PIECES.filter((p) => !placed.includes(p.id)).map((p) => `${p.id} is not in any section`),
  ...placed.filter((id, i) => !ids.has(id) || placed.indexOf(id) !== i).map((id) => `${id} is unknown or placed twice`),
  ...SECTIONS.flatMap((f) => f.pieces.filter((id) => PIECES.find((p) => p.id === id)?.type !== f.type).map((id) => `${id} is in the wrong section (${f.id})`)),
  ...[...RIBBON, ...STORIES, FIRST].filter((id) => !ids.has(id)).map((id) => `${id} is in RIBBON or STORIES but not in PIECES`),
];
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// --- images ---------------------------------------------------------------
await mkdir(path.join(out, "img"), { recursive: true });
await mkdir(path.join(out, "tex"), { recursive: true });
await mkdir(path.join(out, "fonts"), { recursive: true });
const fresh = async (src, dst) => {
  try {
    return (await stat(dst)).mtimeMs >= (await stat(src)).mtimeMs;
  } catch {
    return false;
  }
};
const WIDTHS = [480, 960, 2000];
await Promise.all(
  PIECES.map(async (p) => {
    const src = path.join(root, "images", `${p.id}.jpg`);
    const m = await sharp(src).metadata();
    p.w = m.width;
    p.h = m.height;
    p.sizes = WIDTHS.map((w) => Math.min(w, m.width)).filter((w, i, a) => a.indexOf(w) === i);
    for (const w of p.sizes) {
      const dst = path.join(out, "img", `${p.id}-${w}.webp`);
      if (!(await fresh(src, dst))) await sharp(src).resize(w).webp({ quality: w > 960 ? 88 : 80 }).toFile(dst);
    }
    // A tiny blurred copy inside the page itself, seen until the real picture arrives.
    p.tiny = (await sharp(src).resize({ height: 32 }).blur(0.6).webp({ quality: 45 }).toBuffer()).toString("base64");
    // Pictures for the 3D ribbon: same height, so every card is equally sharp.
    if (RIBBON.includes(p.id)) for (const [name, height] of [["m", 720], ["s", 480]]) {
      for (const [type, how] of [["avif", { quality: 55, effort: 6 }], ["webp", { quality: 78 }]]) {
        const dst = path.join(out, "tex", `${p.id}-${name}.${type}`);
        if (!(await fresh(src, dst))) await sharp(src).resize({ height })[type](how).toFile(dst);
      }
    }
  })
);
const by = Object.fromEntries(PIECES.map((p) => [p.id, p]));

// Share picture: three designs on the page colour.
const share = await Promise.all(
  ["seven-exes-eyes", "ehsaas-tee", "dramanite-auditions"].map(async (id, i) => ({
    input: await sharp(path.join(root, "images", `${id}.jpg`)).resize(360, 450, { fit: "cover" }).toBuffer(),
    left: 30 + i * 390,
    top: 90,
  }))
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: PAGE } }).composite(share).jpeg({ quality: 86 }).toFile(path.join(out, "share.jpg"));

for (const [from, to] of [
  ["@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2", "serif.woff2"],
  ["@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2", "serif-italic.woff2"],
  ["@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "inter.woff2"],
  ["@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2", "mono.woff2"],
]) await copyFile(path.join(root, "node_modules", from), path.join(out, "fonts", to));

// --- page -----------------------------------------------------------------
const srcset = (p) => p.sizes.map((w) => `img/${p.id}-${w}.webp ${w}w`).join(", ");
const alt = (p) => (CLIENTS[p.client].name.startsWith(p.title) ? CLIENTS[p.client].name : `${p.title}, ${CLIENTS[p.client].name}`);

const picture = (p, sizes, first) =>
  `<img src="img/${p.id}-${p.sizes[1] ?? p.sizes[0]}.webp" srcset="${srcset(p)}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt(p))}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const who = (p) => CLIENTS[p.client].caption ?? CLIENTS[p.client].name.split(",")[0];
const ratio = (p) => +(p.w / p.h).toFixed(4);
const kind = Object.fromEntries(SECTIONS.flatMap((f) => f.pieces.map((id) => [id, f])));
const piece = (id) => {
  const p = by[id];
  const ar = ratio(p);
  return `<a class="piece" href="#${p.id}" data-kind="${kind[id].id}" style="--ar:${ar}">
${picture(p, `(max-width: 760px) ${ar > 1.2 ? 92 : 46}vw, ${Math.min(96, Math.ceil(ar * 26))}vw`)}
<span><b>${esc(p.title)}</b> <i>${esc(who(p))}</i></span></a>`;
};
const wall = [FIRST, ...placed.filter((id) => id !== FIRST)].map(piece).join("\n");
const menu = SECTIONS.map((f) => `<a href="#work" data-pick="${f.id}">${esc(f.tab)}</a>`).join("\n");
const picks = [["all", "All", placed.length], ...SECTIONS.map((f) => [f.id, f.tab, f.pieces.length])];
const chips = picks.map(([id, tab, n], i) => `<button type="button" data-pick="${id}" aria-pressed="${!i}">${esc(tab)}<sup>${n}</sup></button>`).join("\n");
const plain = (id, sizes) => { const p = by[id]; return `<img src="img/${id}-480.webp" sizes="${sizes}" srcset="${srcset(p)}" width="${p.w}" height="${p.h}" alt="" loading="lazy" decoding="async" style="--ar:${ratio(p)}">`; };
const stories = STORIES.map((id) => `<div class="phone">${plain(id, "300px")}</div>`).join("\n");

const quotes = QUOTES.map((q) => `<figure><blockquote>“${esc(q.quote)}”</blockquote><figcaption>${esc(q.name)}<span>${esc(q.role)}</span><span>${esc(q.about)}</span></figcaption></figure>`).join("\n");

const data = placed.map((id) => {
  const p = by[id];
  const c = CLIENTS[p.client];
  return { id, tiny: p.tiny, w: p.w, h: p.h, sizes: p.sizes, title: p.title, note: p.note, client: c.name, key: p.client, tools: p.tools ?? c.tools, link: c.link };
});

const css = await readFile(path.join(root, "src/site.css"), "utf8");
const js = (await build({ entryPoints: [path.join(root, "src/site.js")], bundle: true, minify: true, format: "esm", target: "es2022", write: false, legalComments: "none" })).outputFiles[0].text;
const v = createHash("sha1").update(js).digest("hex").slice(0, 8);
await writeFile(path.join(out, "site.js"), js);
// Profile photo: beside the name, and as the browser tab icon.
const face = () => sharp(path.join(root, "src/me.png")).extract({ left: 6, top: 36, width: 150, height: 150 });
const circle = Buffer.from('<svg width="96" height="96"><circle cx="48" cy="48" r="48"/></svg>');
await face().resize(108).webp({ quality: 90 }).toFile(path.join(out, "me.webp"));
await face().resize(180).png({ palette: true }).toFile(path.join(out, "apple-icon.png"));
await face().resize(96).composite([{ input: circle, blend: "dest-in" }]).png({ palette: true }).toFile(path.join(out, "icon.png"));

// Vercel sets the production address during its build. Set SITE_URL elsewhere.
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "";
const description = `Graphic design by ${SITE.name}: posters, brand identities and T-shirts. ${PIECES.length} designs, all on one page.`;
const mail = `mailto:${SITE.email}?subject=${encodeURIComponent("Design project")}`;
const tmpl = await readFile(path.join(root, "src/page.html"), "utf8");
const fill = {
  title: `${SITE.name}, graphic designer`,
  description: esc(description),
  meta: host ? `<link rel="canonical" href="${host}/">\n<meta property="og:url" content="${host}/">\n<meta property="og:image" content="${host}/share.jpg">` : "",
  v, wall, menu, chips, stories, quotes, mail,
  phone: SITE.whatsapp,
  page: PAGE,
  name: SITE.name,
  email: SITE.email,
  whatsapp: `https://wa.me/${SITE.whatsapp}`,
  film: SITE.film,
  brand: SITE.brand,
  uiux: SITE.uiux,
  merch: SITE.merch,
  socials: SITE.socials.map(([l, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${l}</a>`).join("\n"),
  ribbon: JSON.stringify(RIBBON),
  css: css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n"),
  data: JSON.stringify(data).replace(/</g, "\\u003c"),
};
await writeFile(path.join(out, "index.html"), tmpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in fill)) throw new Error(`page.html uses unknown field ${k}`);
  return fill[k];
}));
// Missing pages, and the list of pages for search engines.
await writeFile(path.join(out, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Vishal Kumar</title><meta name="robots" content="noindex"><meta name="theme-color" content="#f4f4f1"><link rel="icon" href="/icon.png">
<script>try{if(localStorage.theme==="dark")document.documentElement.className="alt"}catch{}</script>
<style>@font-face{font-family:Head;src:url(/fonts/serif.woff2) format("woff2");font-weight:200 700;font-display:swap}@font-face{font-family:Text;src:url(/fonts/inter.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#f4f4f1;--ink:#14151a}.alt{--bg:#101116;--ink:#f4f4f1}html{background:var(--bg);color:var(--ink)}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;font:400 17px/1.55 Text,system-ui,sans-serif}h1{font:400 clamp(40px,6vw,96px)/1.05 Head,Georgia,serif;letter-spacing:-.02em;margin:0 0 18px;text-wrap:balance}p{margin:0 0 30px;max-width:30em;opacity:.75;text-wrap:balance}a{color:var(--bg);background:var(--ink);text-decoration:none;font-weight:600;padding:14px 24px;border-radius:12px}a:focus-visible{outline:2px solid var(--ink);outline-offset:4px}</style></head>
<body><h1>This page isn’t here.</h1><p>The link may be old or mistyped. All the work is on the home page.</p><a href="/">See the work</a></body></html>`);
if (host) {
  await writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${host}/sitemap.xml\n`);
  await writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[""].map((u) => `<url><loc>${host}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
}
console.log(`Built ${PIECES.length} designs in ${SECTIONS.length} sections`);

if (process.argv.includes("--serve")) {
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
  createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(out, url === "/" ? "index.html" : url);
    try {
      if (!file.startsWith(out)) throw 0;
      const body = await readFile(file);
      res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }).end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  }).listen(3100, "127.0.0.1", () => console.log("http://localhost:3100"));
}
