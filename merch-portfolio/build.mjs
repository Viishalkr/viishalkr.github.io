// Builds the site into dist/. `--serve` also serves it on port 3400.
import { mkdir, writeFile, copyFile, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import subsetFont from "subset-font";
import { build } from "esbuild";
import { SITE, PROJECTS, BOARDS } from "./src/work.mjs";
import { home, projectPage } from "./src/pages.mjs";

sharp.concurrency(1); // keeps small machines usable while building
const root = import.meta.dirname, out = path.join(root, "dist"), raw = (id, f) => path.join(root, "raw", id, `${f}.jpg`);
for (const d of ["s", "fonts"]) await mkdir(path.join(out, d), { recursive: true });
const fresh = async (src, dst) => { try { return (await stat(dst)).mtimeMs >= (await stat(src)).mtimeMs; } catch { return false; } };
const queue = async (list, job) => { let n = 0; await Promise.all([0, 1].map(async () => { while (n < list.length) await job(list[n++]); })); };
const FORMATS = [["avif", { quality: 58, effort: 3 }], ["webp", { quality: 80 }]];
const save = async (src, name, make) => {
  for (const [type, how] of FORMATS) {
    const dst = path.join(out, `${name}.${type}`);
    if (!(await fresh(src, dst))) await make(sharp(src))[type](how).toFile(dst);
  }
};

// --- pictures ------------------------------------------------------------------
const pics = {}, KINDS = { mock: [480, 900, 1400, 2048], blank: [480, 900, 1232], art: [480, 900, 1280], close: [480, 900, 1600], detail: [480, 900, 1600] };
for (const [f] of BOARDS) KINDS[f] = [640, 1200, 2000];
const flat = (i) => i.extract({ left: 1280, top: 0, width: 1280, height: 1600 }); // the artwork side of the board
const jobs = [];
for (const p of PROJECTS) for (const [kind, widths] of Object.entries(KINDS)) {
  const src = raw(p.id, kind === "art" ? "board" : kind), m = kind === "art" ? { width: 1280, height: 1600 } : await sharp(src).metadata();
  const s = (pics[`${p.id}/${kind}`] = { id: `${p.id}-${kind}`, w: m.width, h: m.height, widths: widths.filter((w) => w <= m.width) });
  for (const w of s.widths) jobs.push([src, `s/${s.id}-${w}`, (i) => (kind === "art" ? flat(i) : i).resize(w)]);
}
await queue(jobs, (j) => save(...j));

// Each print lifted off its garment: whatever differs between the blank and the printed photo is the print.
for (const p of PROJECTS) {
  const W = 900, H = 1125, dst = path.join(out, `s/${p.id}-print-900.webp`);
  pics[`${p.id}/print`] = { id: `${p.id}-print`, w: W, h: H, widths: [480, 900] };
  if (await fresh(raw(p.id, "mock"), dst)) continue;
  const get = (f) => sharp(raw(p.id, f)).resize(W, H).removeAlpha().raw().toBuffer(), [a, b] = [await get("mock"), await get("blank")], art = Buffer.alloc(W * H * 4), dark = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const d = Math.max(...[0, 1, 2].map((k) => Math.abs(a[i * 3 + k] - b[i * 3 + k])));
    for (let k = 0; k < 3; k++) art[i * 4 + k] = a[i * 3 + k];
    art[i * 4 + 3] = dark[i * 4 + 3] = Math.max(0, Math.min(255, (d - 11) * 9));
  }
  const file = (buf) => sharp(buf, { raw: { width: W, height: H, channels: 4 } });
  await save(raw(p.id, "mock"), `s/${p.id}-print-480`, () => file(art).resize(480));
  await save(raw(p.id, "mock"), `s/${p.id}-print-900`, () => file(art));
  await file(dark).resize(240).blur(3.5).webp({ quality: 60 }).toFile(path.join(out, `s/${p.id}-shade.webp`));
}

// Good Mess split into its five inks: every pixel is a mix of the shirt and one ink.
const AREA = { left: 1280 + 160, top: 300, width: 960, height: 1080 };
const mess = PROJECTS.find((p) => p.id === "good-mess"), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
if (!(await fresh(raw("good-mess", "board"), path.join(out, "s/ink-5.webp")))) {
  const { data } = await sharp(raw("good-mess", "board")).extract(AREA).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = AREA.width * AREA.height, bg = [data[0], data[1], data[2]], inks = mess.colors.slice(1).map((c) => hex(c[1]));
  const plates = inks.map((c) => { const b = Buffer.alloc(n * 4); for (let i = 0; i < n; i++) b.set(c, i * 4); return b; });
  for (let i = 0; i < n; i++) {
    const px = [0, 1, 2].map((k) => data[i * 3 + k] - bg[k]); let best = 1e9, at = 0, much = 0;
    inks.forEach((c, j) => {
      const d = c.map((v, k) => v - bg[k]), a = Math.min(1, Math.max(0, (px[0] * d[0] + px[1] * d[1] + px[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
      const e = px.reduce((s, v, k) => s + (v - a * d[k]) ** 2, 0); if (e < best) { best = e; at = j; much = a; }
    });
    plates[at][i * 4 + 3] = much < 0.06 ? 0 : Math.round(much * 255);
  }
  for (const [j, b] of plates.entries()) await sharp(b, { raw: { width: AREA.width, height: AREA.height, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(path.join(out, `s/ink-${j + 1}.webp`));
}

// --- the globe: one sheet of tiles in three sizes -----------------------------------
// m = on the garment, a = flat artwork, c = close-up: the ring above the middle, the one below, then the top and bottom rings.
const GLOBE = "m0 a5 m2 a7 m4 a9 m6 c3 m8 a1 m3 a8 m5 a0 m7 c2 m9 a4 a6 a3 m1 c0 c7 c6 a2 c9 c8 c5".split(" ").map((t) => ({ kind: { m: "mock", a: "art", c: "close" }[t[0]], p: +t[1] }));
for (const [name, W, q] of [["s", 256, 46], ["m", 400, 52], ["l", 640, 56]]) {
  const dst = path.join(out, `globe-${name}.webp`), H = W * 1.25;
  if (await fresh(raw("good-mess", "board"), dst)) continue;
  const parts = [];
  for (const [i, t] of GLOBE.entries()) { const s = sharp(raw(PROJECTS[t.p].id, t.kind === "art" ? "board" : t.kind)); parts.push({ input: await (t.kind === "art" ? flat(s) : s).resize(W, H).toBuffer(), left: (i % 7) * W, top: Math.floor(i / 7) * H }); }
  const sheet = await sharp({ create: { width: 7 * W, height: 4 * H, channels: 3, background: "#111" } }).composite(parts).png({ compressionLevel: 1 }).toBuffer();
  await sharp(sheet).webp({ quality: q + 24 }).toFile(dst);
  await sharp(sheet).avif({ quality: q, effort: 3 }).toFile(dst.replace("webp", "avif"));
}

const me = path.join(root, "src/me.png"), face = (w) => sharp(me).extract({ left: 6, top: 36, width: 150, height: 150 }).resize(w);
await face(108).webp({ quality: 90 }).toFile(path.join(out, "me.webp"));
await face(128).png({ palette: true }).toFile(path.join(out, "icon.png"));
await sharp(path.join(root, "src/profile.jpg")).resize(700).webp({ quality: 82 }).toFile(path.join(out, "portrait.webp"));

// --- fonts ----------------------------------------------------------------------
const mod = (p) => path.join(root, "node_modules", p), wide = "@fontsource-variable";
await copyFile(mod(`${wide}/instrument-sans/files/instrument-sans-latin-wght-normal.woff2`), path.join(out, "fonts/sans.woff2"));
const latin = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "‘’“”·©";
const slim = async (name, file, axes) => writeFile(path.join(out, `fonts/${name}.woff2`), await subsetFont(await readFile(mod(file)), latin, { targetFormat: "woff2", ...(axes && { variationAxes: axes }) }));
await slim("serif", `${wide}/newsreader/files/newsreader-latin-standard-normal.woff2`, { opsz: 72, wght: { min: 200, max: 500 } });
await slim("archivo", `${wide}/archivo/files/archivo-latin-standard-normal.woff2`, { wdth: 125, wght: 700 });
for (const n of PROJECTS.map((p) => p.face).filter((f) => f !== "Archivo")) { const f = n.toLowerCase().replaceAll(" ", "-"); await slim(f, `@fontsource/${f}/files/${f}-latin-400-normal.woff2`); }

// --- pages ----------------------------------------------------------------------
const css = (await readFile(path.join(root, "src/site.css"), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n");
const js = (await build({ entryPoints: [path.join(root, "src/site.js")], bundle: true, minify: true, format: "esm", target: "es2022", write: false })).outputFiles[0].text;
await writeFile(path.join(out, "site.js"), js);
const v = createHash("sha1").update(js).digest("hex").slice(0, 8), host = process.env.SITE_URL ?? "";
const ctx = { SITE, PROJECTS, BOARDS, pics, globe: GLOBE.map((t) => t.p), css, v, host };
await writeFile(path.join(out, "index.html"), home(ctx));
await Promise.all(PROJECTS.map((p, i) => writeFile(path.join(out, `${p.id}.html`), projectPage(ctx, p, PROJECTS[(i + 1) % PROJECTS.length]))));

// Picture shown when a link is shared.
const strip = await Promise.all([2, 5, 6, 8].map(async (n, i) => ({ input: await sharp(raw(PROJECTS[n].id, "mock")).resize(300, 630, { fit: "cover" }).toBuffer(), left: i * 300, top: 0 })));
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#0a0a0a" } }).composite(strip).jpeg({ quality: 86 }).toFile(path.join(out, "share.jpg"));
await copyFile(path.join(root, "vercel.json"), path.join(out, "vercel.json"));
// Missing pages, and the list of pages for search engines.
await writeFile(path.join(out, "404.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Vishal</title><meta name="robots" content="noindex"><meta name="theme-color" content="#0a0a0a"><link rel="icon" href="/icon.png">
<script>try{if(localStorage.theme==="light")document.documentElement.className="alt"}catch{}</script>
<style>@font-face{font-family:Head;src:url(/fonts/serif.woff2) format("woff2");font-weight:200 700;font-display:swap}@font-face{font-family:Text;src:url(/fonts/sans.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#0a0a0a;--ink:#ecebe6}.alt{--bg:#e9e8e3;--ink:#121211}html{background:var(--bg);color:var(--ink)}body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;font:400 17px/1.55 Text,system-ui,sans-serif}h1{font:400 clamp(40px,6vw,96px)/1.05 Head,Georgia,serif;letter-spacing:-.02em;margin:0 0 18px;text-wrap:balance}p{margin:0 0 30px;max-width:30em;opacity:.75;text-wrap:balance}a{color:var(--bg);background:var(--ink);text-decoration:none;font-weight:600;padding:14px 24px;border-radius:12px}a:focus-visible{outline:2px solid var(--ink);outline-offset:4px}</style></head>
<body><h1>This page isn’t here.</h1><p>The link may be old or mistyped. All the work is on the home page.</p><a href="/">See the work</a></body></html>`);
if (host) {
  await writeFile(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${host}/sitemap.xml\n`);
  await writeFile(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", ...PROJECTS.map((p) => p.id)].map((u) => `<url><loc>${host}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
}
console.log(`Built ${PROJECTS.length} projects, ${Object.keys(pics).length} pictures`);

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
  }).listen(3400, () => console.log("http://localhost:3400"));
}
