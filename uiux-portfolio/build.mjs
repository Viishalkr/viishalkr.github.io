// Builds the site into dist/. `--serve` also serves it on port 3200.
import { mkdir, writeFile, copyFile, readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import subsetFont from "subset-font";
import { build } from "esbuild";
import { SITE, PROJECTS, CARDS } from "./src/work.mjs";
import { home, casePage } from "./src/pages.mjs";

sharp.concurrency(1); // keeps small machines usable while building
const root = import.meta.dirname;
const out = path.join(root, "dist");
for (const d of ["s", "c", "fonts"]) await mkdir(path.join(out, d), { recursive: true });
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fresh = async (src, dst) => { try { return (await stat(dst)).mtimeMs >= (await stat(src)).mtimeMs; } catch { return false; } };

// Figma frames have rounded, see-through corners. Each corner takes the color of the nearest
// real pixel in its row, so a screen can be cropped or rounded without a white edge.
const filled = async (src) => {
  const dst = src.replace("/screens/", "/filled/");
  if (await fresh(src, dst)) return dst;
  const corner = await sharp(src).ensureAlpha().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
  if (corner[3] === 255) return src;
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, at = (x, y) => (y * w + x) * 4;
  for (let y = 0; y < h; y++) for (const [from, dir] of [[0, 1], [w - 1, -1]]) {
    let x = from;
    while (x >= 0 && x < w && data[at(x, y) + 3] < 255) x += dir;
    if (x === from || x < 0 || x >= w) continue;
    const c = data.subarray(at(x, y), at(x, y) + 4);
    for (let k = from; k !== x; k += dir) data.set(c, at(k, y));
  }
  await mkdir(path.dirname(dst), { recursive: true });
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).flatten({ background: "#fff" }).png({ compressionLevel: 3 }).toFile(dst);
  return dst;
};

// --- screens -----------------------------------------------------------------
const missing = [];
for (const p of PROJECTS) for (const s of p.screens) {
  s.src = path.join(root, "raw", p.id, "screens", `${s.file}.png`);
  s.id = `${p.id}-${slug(s.file)}`;
  if (existsSync(s.src)) { s.src = await filled(s.src); continue; }
  missing.push(`${p.name}: ${s.file}`);
  const [w, h] = s.kind === "phone" ? [780, 1688] : [2160, 1440];
  s.src = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${p.bg}"/><text x="50%" y="50%" text-anchor="middle" font-family="Arial" font-size="60" fill="${p.ink}">${s.label}</text></svg>`)).png().toBuffer();
}
if (missing.length) {
  console.warn(`${missing.length} screens are missing and shown as plain colour`);
  if (process.env.STRICT) { console.error(missing.join("\n")); process.exit(1); }
}
const FORMATS = [["avif", { quality: 58, effort: 4 }], ["webp", { quality: 82 }]];
const save = async (src, name, make) => {
  for (const [type, how] of FORMATS) {
    const dst = path.join(out, `${name}.${type}`);
    if (typeof src === "string" && (await fresh(src, dst))) continue;
    await make(sharp(src).flatten({ background: "#ffffff" }))[type](how).toFile(dst);
  }
};
const all = PROJECTS.flatMap((p) => p.screens.map((s) => ({ ...s, p })));
let next = 0;
await Promise.all(Array.from({ length: 2 }, async () => {
  while (next < all.length) {
    const s = all[next++];
    const m = await sharp(s.src).metadata();
    const o = s.p.screens.find((x) => x.id === s.id);
    o.w = m.width; o.h = m.height;
    o.widths = s.kind === "phone" ? [260, 520, 780] : [640, 1280, 2160];
    for (const w of o.widths) await save(s.src, `s/${s.id}-${w}`, (i) => i.resize(w));
  }
}));
// Opening film: 4 by 5 crops.
const cards = await Promise.all(CARDS.map(async ([pid, file, top], i) => {
  const p = PROJECTS.find((x) => x.id === pid), s = p.screens.find((x) => x.file === `phone ${file}`);
  if (!s) throw new Error(`card ${pid} ${file} does not exist`);
  const h = Math.round(s.w * 1.25), y = Math.round((s.h - h) * top), id = `${i}-${pid}`;
  for (const w of [360, 720]) await save(s.src, `c/${id}-${w}`, (x) => x.extract({ left: 0, top: y, width: s.w, height: h }).resize(w));
  return { id, p, s };
}));
// One sheet with a small square of every screen, for the two waves.
const TILE = 144, COLS = 10;
const tiles = await Promise.all(all.map(async (s, i) => ({ input: await sharp(s.src).flatten({ background: "#fff" }).resize(TILE, TILE, { position: "top" }).toBuffer(), left: (i % COLS) * TILE, top: Math.floor(i / COLS) * TILE })));
await sharp({ create: { width: COLS * TILE, height: Math.ceil(all.length / COLS) * TILE, channels: 3, background: "#fff" } }).composite(tiles).avif({ quality: 55 }).toFile(path.join(out, "tiles.avif"));

// --- photos, fonts ---------------------------------------------------------------
await sharp(path.join(root, "src/me.png")).extract({ left: 6, top: 36, width: 150, height: 150 }).resize(108).webp({ quality: 90 }).toFile(path.join(out, "me.webp"));
await sharp(path.join(root, "src/me.png")).extract({ left: 6, top: 36, width: 150, height: 150 }).resize(128).png({ palette: true }).toFile(path.join(out, "icon.png"));
await sharp(path.join(root, "src/profile.jpg")).resize(1200).webp({ quality: 82 }).toFile(path.join(out, "portrait.webp"));
const fontFile = (pkg, file) => path.join(root, "node_modules/@fontsource-variable", pkg, "files", file);
await copyFile(fontFile("instrument-sans", "instrument-sans-latin-wght-normal.woff2"), path.join(out, "fonts/sans.woff2"));
await Promise.all(["inter", "geist", "urbanist", "figtree"].map(async (f) => {
  const text = PROJECTS.map((p) => p.font + p.button + p.name).join("") + "Aa0123456789";
  await writeFile(path.join(out, `fonts/${f}.woff2`), await subsetFont(await readFile(fontFile(f, `${f}-latin-wght-normal.woff2`)), text, { targetFormat: "woff2" }));
}));

// --- pages ------------------------------------------------------------------------
const css = (await readFile(path.join(root, "src/site.css"), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n");
const js = await build({ entryPoints: { site: path.join(root, "src/site.js") }, bundle: true, minify: true, format: "esm", target: "es2022", write: false });
const code = js.outputFiles[0].text;
await writeFile(path.join(out, "site.js"), code);
const v = createHash("sha1").update(code).digest("hex").slice(0, 8);
const host = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
const posters = ["dramanite-auditions", "seven-exes-eyes", "pantheon-quiz"];
await Promise.all(posters.map((n) => sharp(path.join(root, "../graphic-portfolio/images", `${n}.jpg`)).resize(480, 600, { position: "top" }).webp({ quality: 80 }).toFile(path.join(out, `c/${n}.webp`))));
const ctx = { posters, SITE, PROJECTS, cards, all, css, v, host, TILE, COLS };
await writeFile(path.join(out, "index.html"), home(ctx));
await Promise.all(PROJECTS.map((p, i) => writeFile(path.join(out, `${p.id}.html`), casePage(ctx, p, PROJECTS[(i + 1) % PROJECTS.length]))));

// Picture shown when a link is shared.
const share = await Promise.all(cards.slice(0, 7).map(async (c, i) => {
  const pic = await sharp(path.join(out, `c/${c.id}-360.webp`)).resize(230, 288).composite([{ input: Buffer.from('<svg width="230" height="288"><rect width="230" height="288" rx="24" fill="#fff"/></svg>'), blend: "dest-in" }]).png().toBuffer();
  const input = await sharp(pic).rotate((i - 3) * 3, { background: "#0000" }).toBuffer();
  return { input, left: 25 + i * 150, top: 150 + Math.abs(i - 3) * 9 };
}));
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#fafafa" } }).composite(share).jpeg({ quality: 88 }).toFile(path.join(out, "share.jpg"));
await copyFile(path.join(root, "vercel.json"), path.join(out, "vercel.json"));
// Missing pages, and the list of pages for search engines.
await writeFile(path.join(out, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Vishal Kumar</title><meta name="robots" content="noindex"><meta name="theme-color" content="#fafafa"><link rel="icon" href="/icon.png">
<script>try{if(localStorage.theme==="dark")document.documentElement.className="alt"}catch{}</script>
<style>@font-face{font-family:Head;src:url(/fonts/sans.woff2) format("woff2");font-weight:200 700;font-display:swap}@font-face{font-family:Text;src:url(/fonts/inter.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#fafafa;--ink:#121212}.alt{--bg:#151516;--ink:#f1f1ef}html{background:var(--bg);color:var(--ink)}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;font:400 17px/1.55 Text,system-ui,sans-serif}h1{font:400 clamp(40px,6vw,96px)/1.05 Head,Georgia,serif;letter-spacing:-.02em;margin:0 0 18px;text-wrap:balance}p{margin:0 0 30px;max-width:30em;opacity:.75;text-wrap:balance}a{color:var(--bg);background:var(--ink);text-decoration:none;font-weight:600;padding:14px 24px;border-radius:12px}a:focus-visible{outline:2px solid var(--ink);outline-offset:4px}</style></head>
<body><h1>This page isn’t here.</h1><p>The link may be old or mistyped. All the work is on the home page.</p><a href="/">See the work</a></body></html>`);
if (host) {
  await writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${host}/sitemap.xml\n`);
  await writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...PROJECTS.map((p) => p.id)].map((u) => `<url><loc>${host}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
}
console.log(`Built ${all.length} screens in ${PROJECTS.length} projects`);

if (process.argv.includes("--serve")) {
  const TYPES = { html: "text/html; charset=utf-8", js: "text/javascript", avif: "image/avif", webp: "image/webp", png: "image/png", jpg: "image/jpeg", woff2: "font/woff2" };
  createServer(async (req, res) => {
    let p = path.normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (p === "/") p = "/index.html";
    if (!path.extname(p)) p += ".html";
    try {
      const body = await readFile(path.join(out, p));
      res.writeHead(200, { "content-type": TYPES[path.extname(p).slice(1)] ?? "application/octet-stream" }).end(body);
    } catch { res.writeHead(404).end("Not found"); }
  }).listen(3200, () => console.log("http://localhost:3200"));
}
