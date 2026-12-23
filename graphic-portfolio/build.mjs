// Builds the site into dist/. `--serve` also serves it on port 3100.
import { mkdir, writeFile, copyFile, readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import path from "node:path";
import sharp from "sharp";
import { SITE, CLIENTS, PIECES, SECTIONS, LEAD } from "./src/work.mjs";

const root = import.meta.dirname;
const out = path.join(root, "dist");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const PAGE = { black: "#0d0d0d", light: "#e9e9e7" }[SITE.theme];
if (!PAGE) throw new Error(`Unknown theme "${SITE.theme}"`);

// --- checks: every design is in its section once ---
const placed = SECTIONS.flatMap((f) => f.pieces);
const ids = new Set(PIECES.map((p) => p.id));
const problems = [
  ...PIECES.filter((p) => !placed.includes(p.id)).map((p) => `${p.id} is not in any section`),
  ...placed.filter((id, i) => !ids.has(id) || placed.indexOf(id) !== i).map((id) => `${id} is unknown or placed twice`),
  ...SECTIONS.flatMap((f) => f.pieces.filter((id) => PIECES.find((p) => p.id === id)?.type !== f.type).map((id) => `${id} is in the wrong section (${f.id})`)),
  ...LEAD.filter((id) => !ids.has(id)).map((id) => `${id} is in LEAD but not in PIECES`),
];
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// --- images ---------------------------------------------------------------
await mkdir(path.join(out, "img"), { recursive: true });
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
  })
);
const by = Object.fromEntries(PIECES.map((p) => [p.id, p]));

// Share picture: three designs on the page colour.
const share = await Promise.all(
  ["dramanite-auditions", "ehsaas-tee", "heritage-night"].map(async (id, i) => ({
    input: await sharp(path.join(root, "images", `${id}.jpg`)).resize(360, 450, { fit: "cover" }).toBuffer(),
    left: 30 + i * 390,
    top: 90,
  }))
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: PAGE } }).composite(share).jpeg({ quality: 86 }).toFile(path.join(out, "share.jpg"));

await copyFile(path.join(root, "node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2"), path.join(out, "fonts/hanken.woff2"));

// --- page -----------------------------------------------------------------
const srcset = (p) => p.sizes.map((w) => `img/${p.id}-${w}.webp ${w}w`).join(", ");
const alt = (p) => (CLIENTS[p.client].name.startsWith(p.title) ? CLIENTS[p.client].name : `${p.title}, ${CLIENTS[p.client].name}`);

const picture = (p, sizes, first) =>
  `<img src="img/${p.id}-${p.sizes[1] ?? p.sizes[0]}.webp" srcset="${srcset(p)}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(alt(p))}"${first ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
const who = (p) => CLIENTS[p.client].caption ?? CLIENTS[p.client].name.split(",")[0];
const ratio = (p) => +(p.w / p.h).toFixed(4);
const piece = (id) => {
  const p = by[id];
  const ar = ratio(p);
  return `<a class="piece" href="#${p.id}" style="--ar:${ar}">
${picture(p, `(max-width: 760px) ${ar > 1.2 ? 92 : 46}vw, ${Math.min(96, Math.ceil(ar * 40))}vw`)}
<span><b>${esc(p.title)}</b> ${esc(who(p))}</span></a>`;
};
// A deep shade of each poster's own colour, dark enough for the light text.
const lin = (c) => (c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
const shade = async (id) => {
  const px = await sharp(path.join(out, `img/${id}-480.webp`)).resize(48, 48, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const sum = [0, 0, 0];
  let all = 0;
  for (let i = 0; i < px.length; i += 3) {
    const c = [px[i], px[i + 1], px[i + 2]];
    const weight = (Math.max(...c) - Math.min(...c)) ** 2 + 1;
    all += weight;
    c.forEach((v, k) => { sum[k] += v * weight; });
  }
  let c = sum.map((v) => v / all);
  const light = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
  while (light(c) > 0.019) c = c.map((v) => v * 0.96);
  return `rgb(${c.map(Math.round).join(" ")})`;
};
const tones = Object.fromEntries(await Promise.all(SECTIONS.find((f) => f.id === "posters").pieces.map(async (id) => [id, await shade(id)])));

const flip = (id, sizes = "(max-width: 760px) 84vw, 40vw") => {
  const p = by[id];
  return `<a href="#${id}" tabindex="-1" style="--ar:${ratio(p)}"><img src="img/${id}-${p.sizes[1] ?? p.sizes[0]}.webp" srcset="${srcset(p)}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="" loading="lazy" decoding="async"></a>`;
};
// Each section opens in its own way: see "section openers" in site.js.
const group = (name, ids, sizes) => `<div class="${name}" aria-hidden="true">\n${ids.map((id) => flip(id, sizes)).join("\n")}\n</div>`;
const NOW = `<p class="now" aria-hidden="true"><span></span><span></span></p>`;
const OPENERS = {
  posters: (ids) => group("flips", ids) + NOW,
  tees: (ids) => group("flips", ids) + `<i class="pull" aria-hidden="true"></i>` + NOW,
  brand: (ids) => group("flips", ids) + group("index", ids, "12vw") + NOW,
  merch: (ids) => group("belt", ids.filter((_, i) => i % 2 === 0)) + group("belt back", ids.filter((_, i) => i % 2)),
};
const sections = SECTIONS.map((f) => `<section id="${f.id}" aria-labelledby="h-${f.id}">
<div class="opener" data-kind="${f.id}"><div class="stage">
<h2 id="h-${f.id}"><span data-word="${esc(f.tab)}">${esc(f.tab)}</span></h2>
${OPENERS[f.id](f.pieces)}
</div></div>
<p class="line">${esc(f.line)}</p>
<div class="wall">
${f.pieces.map(piece).join("\n")}
</div>
</section>`).join("\n");
const menu = SECTIONS.map((f) => `<a href="#${f.id}">${esc(f.tab)}</a>`).join("\n");
const lead = LEAD.map((id, i) => `<a href="#${id}" style="--ar:${ratio(by[id])}">${picture(by[id], `(max-width: 760px) ${Math.ceil(ratio(by[id]) * 96)}vw, ${Math.ceil(ratio(by[id]) * 40)}vw`, i < 3)}</a>`).join("\n");

const data = placed.map((id) => {
  const p = by[id];
  const c = CLIENTS[p.client];
  return { id, w: p.w, h: p.h, sizes: p.sizes, title: p.title, note: p.note, client: c.name, key: p.client, tools: p.tools ?? c.tools, link: c.link };
});

const css = await readFile(path.join(root, "src/site.css"), "utf8");
const js = await readFile(path.join(root, "src/site.js"), "utf8");
const v = createHash("sha1").update(css + js).digest("hex").slice(0, 8);
await writeFile(path.join(out, "site.css"), css);
await writeFile(path.join(out, "site.js"), js);
await writeFile(path.join(out, "icon.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#0d0d0d" d="M0 0h32v32H0z"/><path fill="#f2f2f0" d="M5 6h8l3.500 12L20 6h7l-7.500 20h-7z"/></svg>`);

// Vercel sets the production address during its build. Set SITE_URL elsewhere.
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || "";
const description = `Graphic design by ${SITE.name}: posters, brand identities, T-shirts and merch. ${PIECES.length} designs, all on one page.`;
const mail = `mailto:${SITE.email}?subject=${encodeURIComponent("Design project")}`;
const tmpl = await readFile(path.join(root, "src/page.html"), "utf8");
const fill = {
  title: `${SITE.name}, graphic designer`,
  description: esc(description),
  meta: host ? `<link rel="canonical" href="${host}/">\n<meta property="og:url" content="${host}/">\n<meta property="og:image" content="${host}/share.jpg">` : "",
  v, sections, menu, lead, mail,
  page: PAGE,
  theme: SITE.theme,
  name: SITE.name,
  email: SITE.email,
  whatsapp: `https://wa.me/${SITE.whatsapp}`,
  film: SITE.film,
  socials: SITE.socials.map(([l, u]) => `<a href="${u}" target="_blank" rel="noreferrer">${l}</a>`).join("\n"),
  tones: JSON.stringify(tones),
  sets: JSON.stringify({ lead: LEAD, ...Object.fromEntries(SECTIONS.map((f) => [f.id, f.pieces])) }),
  data: JSON.stringify(data).replace(/</g, "\\u003c"),
};
await writeFile(path.join(out, "index.html"), tmpl.replace(/\{\{(\w+)\}\}/g, (_, k) => {
  if (!(k in fill)) throw new Error(`page.html uses unknown field ${k}`);
  return fill[k];
}));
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
