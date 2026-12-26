// Builds the site into dist/. `--serve` also serves it on port 3300.
import { mkdir, writeFile, copyFile, readFile, readdir, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import subsetFont from "subset-font";
import { build } from "esbuild";
import { SITE, BRANDS, all } from "./src/work.mjs";
import { home, brandPage } from "./src/pages.mjs";

sharp.concurrency(1); // keeps small machines usable while building
const root = import.meta.dirname, out = path.join(root, "dist"), raw = path.join(root, "raw");
for (const d of ["s", "p", "fonts"]) await mkdir(path.join(out, d), { recursive: true });
const fresh = async (src, dst) => { try { return (await stat(dst)).mtimeMs >= (await stat(src)).mtimeMs; } catch { return false; } };
const queue = async (list, job) => { let n = 0; await Promise.all([0, 1].map(async () => { while (n < list.length) await job(list[n++]); })); };
const FORMATS = [["avif", { quality: 56, effort: 3 }], ["webp", { quality: 80 }]];
const save = async (src, name, make) => {
  for (const [type, how] of FORMATS) {
    const dst = path.join(out, `${name}.${type}`);
    if (!(await fresh(src, dst))) await make(sharp(src).flatten({ background: "#fff" }))[type](how).toFile(dst);
  }
};

// --- pictures ------------------------------------------------------------------
const files = Object.fromEntries(await Promise.all(BRANDS.map(async (b) => [b.id, await readdir(path.join(raw, b.id))])));
for (const s of all) {
  const f = files[s.b.id].find((x) => x.replace(/\.\w+$/, "") === s.file);
  if (!f) throw new Error(`${s.b.name} has no picture called ${s.file}`);
  s.src = path.join(raw, s.b.id, f);
  const m = await sharp(s.src).metadata();
  s.w = m.width; s.h = m.height;
  s.widths = [320, 640, 1100, 1800].filter((w, i) => i < 2 || w <= s.w * 1.05);
}
await queue(all, async (s) => { for (const w of s.widths) await save(s.src, `s/${s.id}-${w}`, (i) => i.resize(w)); });
const sheets = BRANDS.flatMap((b) => Array.from({ length: b.pages }, (_, i) => [b.id, String(i + 1).padStart(2, "0")]));
await queue(sheets, async ([id, n]) => { for (const w of [520, 1600]) await save(path.join(raw, "pages", `${id}-${n}.png`), `p/${id}-${n}-${w}`, (i) => i.resize(w)); });
// The website inside the laptop picture, for the browser window on the home page.
await save(path.join(raw, "ahem/website-on-laptop.jpg"), "s/ahem-web", (i) => i.extract({ left: 520, top: 325, width: 1058, height: 652 }));

// One sheet holding a small copy of every mockup, for the opening swirl.
const CELL = 280, COLS = 10;
const mixed = Array.from({ length: Math.max(...BRANDS.map((b) => all.filter((s) => s.b === b).length)) }, (_, i) => BRANDS.map((b) => all.filter((s) => s.b === b)[i])).flat().filter(Boolean);
const atlas = await Promise.all(mixed.map(async (s, i) => {
  const r = Math.min(1.25, Math.max(0.74, s.w / s.h)), w = Math.round(r > 1 ? CELL : CELL * r), h = Math.round(r > 1 ? CELL / r : CELL);
  return { w, h, input: await sharp(s.src).flatten({ background: "#fff" }).resize(w, h, { fit: "cover", position: s.w / s.h > 1.3 ? "attention" : "centre" }).toBuffer(), left: (i % COLS) * CELL, top: Math.floor(i / COLS) * CELL };
}));
await sharp({ create: { width: COLS * CELL, height: Math.ceil(mixed.length / COLS) * CELL, channels: 3, background: "#111" } }).composite(atlas.map(({ input, left, top }) => ({ input, left, top }))).avif({ quality: 52, effort: 3 }).toFile(path.join(out, "swirl.avif"));
const swirl = atlas.map((a) => [a.left, a.top, a.w, a.h]);

await sharp(path.join(root, "src/me.png")).extract({ left: 6, top: 36, width: 150, height: 150 }).resize(108).webp({ quality: 90 }).toFile(path.join(out, "me.webp"));
await sharp(path.join(root, "src/me.png")).extract({ left: 6, top: 36, width: 150, height: 150 }).resize(128).png({ palette: true }).toFile(path.join(out, "icon.png"));
await sharp(path.join(root, "src/profile.jpg")).resize(700).webp({ quality: 82 }).toFile(path.join(out, "portrait.webp"));

// --- logos ----------------------------------------------------------------------
const logos = {};
for (const f of await readdir(path.join(raw, "logos"))) logos[f.replace(".svg", "")] = (await readFile(path.join(raw, "logos", f), "utf8"))
  // Still Good's mark arrives as thousands of tiny straight steps: keep the ones that change the shape.
  .replace(/ d="(M[^"]{9000,})"/g, (_, d) => ` d="${thin(d)}"`)
  .replace(/<svg[^>]*>/, (t) => t.replace(/ (width|height|style|data-name)="[^"]*"/g, ""));
function thin(d) {
  if (/[^MLZ\d\s.\-]/.test(d)) return d;
  const keep = (p, tol) => {
    if (p.length < 3) return p;
    const [a, b] = [p[0], p.at(-1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let far = 0, at = 0;
    p.forEach((q, i) => { const e = len ? Math.abs((b[0] - a[0]) * (a[1] - q[1]) - (a[0] - q[0]) * (b[1] - a[1])) / len : Math.hypot(q[0] - a[0], q[1] - a[1]); if (e > far) { far = e; at = i; } });
    return far <= tol ? [a, b] : [...keep(p.slice(0, at + 1), tol).slice(0, -1), ...keep(p.slice(at), tol)];
  };
  return d.split("M").filter(Boolean).map((part) => { const p = part.replace("Z", "").split("L").map((x) => x.trim().split(/\s+/).map(Number)); return "M" + keep(p, 0.045).map((q) => q.join(" ")).join("L") + "Z"; }).join("");
}

// --- fonts ----------------------------------------------------------------------
const mod = (p) => path.join(root, "node_modules", p);
const wide = "@fontsource-variable";
await copyFile(mod(`${wide}/instrument-sans/files/instrument-sans-latin-wght-normal.woff2`), path.join(out, "fonts/sans.woff2"));
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "‘’“”·£©°→";
for (const [name, file, axes] of [
  ["serif", `${wide}/newsreader/files/newsreader-latin-standard-normal.woff2`, { opsz: 72, wght: { min: 200, max: 500 } }],
  ["young-serif", "@fontsource/young-serif/files/young-serif-latin-400-normal.woff2"],
  ["familjen", `${wide}/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2`],
  ["archivo", `${wide}/archivo/files/archivo-latin-standard-normal.woff2`, { wdth: 125 }],
  ["anybody", `${wide}/anybody/files/anybody-latin-wght-normal.woff2`],
]) await writeFile(path.join(out, `fonts/${name}.woff2`), await subsetFont(await readFile(mod(file)), latin, { targetFormat: "woff2", ...(axes && { variationAxes: axes }) }));

// --- pages ----------------------------------------------------------------------
const css = (await readFile(path.join(root, "src/site.css"), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n");
const js = await build({ entryPoints: { site: path.join(root, "src/site.js"), stones: path.join(root, "src/stones.js") }, outdir: out, bundle: true, minify: true, format: "esm", target: "es2022", write: false, external: ["./stones.js*"] });
for (const f of js.outputFiles) await writeFile(f.path, f.text);
const v = createHash("sha1").update(js.outputFiles.map((f) => f.text).join("")).digest("hex").slice(0, 8);
const host = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
const ctx = { SITE, BRANDS, all, swirl, logos, css, v, host };
await writeFile(path.join(out, "index.html"), home(ctx));
await Promise.all(BRANDS.map((b, i) => writeFile(path.join(out, `${b.id}.html`), brandPage(ctx, b, BRANDS[(i + 1) % BRANDS.length]))));

// Picture shown when a link is shared.
const strip = await Promise.all(BRANDS.map(async (b, i) => ({ input: await sharp(all.find((s) => s.b === b && s.file === { awhile: "five-tins", ahem: "symbol-3d", "still-good": "steel-symbol", "mag-6": "poster", samesy: "stacked-mugs" }[b.id]).src).resize(240, 630, { fit: "cover" }).toBuffer(), left: i * 240, top: 0 })));
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0a0a0a" } }).composite(strip).jpeg({ quality: 86 }).toFile(path.join(out, "share.jpg"));
await copyFile(path.join(root, "vercel.json"), path.join(out, "vercel.json"));
// Missing pages, and the list of pages for search engines.
await writeFile(path.join(out, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Vishal Kumar</title><meta name="robots" content="noindex"><meta name="theme-color" content="#090909"><link rel="icon" href="/icon.png">
<script>try{if(localStorage.theme==="light")document.documentElement.className="alt"}catch{}</script>
<style>@font-face{font-family:Head;src:url(/fonts/serif.woff2) format("woff2");font-weight:200 700;font-display:swap}@font-face{font-family:Text;src:url(/fonts/sans.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#090909;--ink:#ecebe6}.alt{--bg:#e9e8e3;--ink:#121211}html{background:var(--bg);color:var(--ink)}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;font:400 17px/1.55 Text,system-ui,sans-serif}h1{font:400 clamp(40px,6vw,96px)/1.05 Head,Georgia,serif;letter-spacing:-.02em;margin:0 0 18px;text-wrap:balance}p{margin:0 0 30px;max-width:30em;opacity:.75;text-wrap:balance}a{color:var(--bg);background:var(--ink);text-decoration:none;font-weight:600;padding:14px 24px;border-radius:12px}a:focus-visible{outline:2px solid var(--ink);outline-offset:4px}</style></head>
<body><h1>This page isn’t here.</h1><p>The link may be old or mistyped. All the work is on the home page.</p><a href="/">See the work</a></body></html>`);
if (host) {
  await writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${host}/sitemap.xml\n`);
  await writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...BRANDS.map((b) => b.id)].map((u) => `<url><loc>${host}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
}
console.log(`Built ${all.length} mockups and ${sheets.length} project pages`);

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
  }).listen(3300, () => console.log("http://localhost:3300"));
}
