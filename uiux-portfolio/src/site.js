import Lenis from "lenis";
import { sideways, sweep } from "./sideways.js";

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// A mouse wheel moves the page in jumps: glide between them instead.
const lenis = still ? null : new Lenis({ lerp: 0.085, autoRaf: true, prevent: (el) => el.nodeName === "DIALOG" });
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
// Answers the first bit of scroll at once, and still settles gently.
const ease = (t) => mix(t, smooth(t), 0.6);

// Headlines rise in once they are on screen.
const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
$$("[data-see]").forEach((el) => seen.observe(el));
// Runs fn every frame, only while el is on screen.
const whileSeen = (el, fn) => {
  let id = 0, last = 0;
  const tick = (now) => { fn(now, Math.min(40, now - last || 16)); last = now; id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); id = 0; last = performance.now(); if (e.isIntersecting) id = requestAnimationFrame(tick); }, { rootMargin: "80px" }).observe(el);
};

// --- opening film: one set of cards moves through four arrangements -----------
const film = $(".film");
if (film) {
  const cards = $$(".card", film), scenes = $$(".scene", film), tags = $$(".tag", film), folder = $(".folder", film), stage = $(".stage", film);
  const N = cards.length, MID = (N - 1) / 2;
  let W, H, cw, ch, small, short, plan, range, pos = null, start = 0, active = -1;
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight; cw = cards[0].offsetWidth; ch = cw * 1.25;
    short = H <= 500 && W > H;                 // a phone held sideways
    small = W <= 760 && !short;
    range = film.offsetHeight - H;
    tags.forEach((t) => { t._w = t.offsetWidth; });
    const side = small ? 16 : clamp(W * 0.028, 16, 40), nav = 84;
    const fan = small ? (W - cw * 1.02) / (N - 1) : cw * 0.82;
    const area = small ? { w: W - 24, x: 0 } : { w: Math.min(W * 0.52, 860), x: 0 };
    if (!small) area.x = W / 2 - side - area.w / 2;
    const pad = small ? 12 : 22, gap = small ? 8 : 14, gs = (area.w - pad * 2 - gap * 3) / 4 / cw;
    area.h = pad * 2 + gap + ch * gs * 2;
    // On phones the text above decides how high the cards may go.
    const under = (n, q) => { const el = $(q, scenes[n]); return el.offsetTop + el.offsetHeight - H / 2; };
    area.y = small ? Math.max(H / 2 - area.h / 2 - 40, 0) : short ? 26 : 14;
    const y0 = small ? Math.min(Math.max(H * 0.02, under(0, "h1") + 44 + ch / 2), $(".under", scenes[0]).offsetTop - H / 2 - ch / 2 - cw * 0.27 - 8) : H * (short ? 0.02 : 0.055);
    const y2 = small ? Math.min(Math.max(H * 0.13, under(2, "h2") + 46 + ch / 2), H / 2 - ch * 0.95) : H * (short ? 0.17 : 0.2);
    Object.assign(folder.style, { width: `${area.w}px`, height: `${area.h}px`, marginLeft: `${area.x - area.w / 2}px`, marginTop: `${area.y - area.h / 2}px` });
    const top = small ? Math.max(H * 0.02, under(1, "p") + 44 + ch / 2) : -H / 2 + (short ? 94 : nav) + ch / 2, bottom = H / 2 - ch / 2 - (small ? 20 : 28);
    plan = [
      (i) => { const d = i - MID; return { x: d * fan, y: y0 + d * d * cw * 0.022, r: d * (small ? 2.4 : 2.8), s: 1 }; },
      (i) => { const t = i / (N - 1); return { x: small ? mix(-W / 2 + cw * 0.56, W / 2 - cw * 0.56, t) : mix(-W * (short ? 0.055 : 0.1), W / 2 - side - cw / 2, t), y: mix(top, bottom, t), r: 0, s: 1 }; },
      (i) => { const a = (i - MID) * (small ? 10 : 11.5) * Math.PI / 180, R = ch * (small ? 1.25 : 1.35); return { x: Math.sin(a) * R, y: y2 + (1 - Math.cos(a)) * R, r: a * 180 / Math.PI, s: small || short ? 1 : 1.12 }; },
      (i) => { const c = i % 4, r = i >> 2; return { x: area.x - area.w / 2 + pad + cw * gs / 2 + c * (cw * gs + gap), y: area.y - area.h / 2 + pad + ch * gs / 2 + r * (ch * gs + gap), r: 0, s: gs }; },
    ];
  };
  const draw = (now, dt) => {
    const goal = clamp(-film.getBoundingClientRect().top / range) * 3.12;
    pos = pos === null || still ? goal : mix(pos, goal, 1 - Math.exp(-dt / 90));
    const p = Math.min(pos, 2.9999), k = Math.floor(p), f = clamp((p - k - 0.03) / 0.97);
    const born = still ? 1 : clamp((now - start) / 1500);
    const place = [];
    for (let i = 0; i < N; i++) {
      const t = still ? +(f > 0.5) : ease(clamp(f * 1.25 - (i / N) * 0.25)), a = plan[k](i), b = plan[k + 1](i);
      const g = 1 - Math.pow(1 - clamp(born * 1.5 - 0.25 - Math.abs(i - MID) * 0.03), 4), up = 1 - Math.pow(1 - clamp(born * 2.6), 4);
      const q = { x: mix(a.x, b.x, t) * g, y: mix(a.y, b.y, t) + (1 - up) * H * 0.7, r: mix(a.r, b.r, t) * g, s: mix(a.s, b.s, t) };
      place.push(q);
      cards[i].style.transform = `translate3d(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px,0) rotate(${q.r.toFixed(2)}deg) scale(${q.s.toFixed(4)})`;
    }
    folder.style.opacity = k === 2 ? clamp((f - 0.45) * 3) : 0;
    const scene = f < 0.26 ? k : f > 0.6 ? k + 1 : -1;   // no words while the cards cross their place
    if (scene !== active) { active = scene; scenes.forEach((s, i) => { s.classList.toggle("on", i === scene); s.inert = i !== scene; }); }
    for (const t of tags) {
      const n = +t.dataset.scene, near = n === k ? 1 - f * 5 : n === k + 1 ? f * 5 - 4 : 0, o = clamp(near) * (n ? 1 : clamp(born * 4 - 3)), q = place[t.dataset.card];
      t.style.opacity = o;
      if (!o) continue;
      const left = t.dataset.side === "l", w = t._w, half = cw * q.s / 2;
      const x = clamp(left ? q.x - half - w * 0.45 : q.x + half - w * 0.55, -W / 2 + 10, W / 2 - w - 10);
      t.style.transform = `translate(${x.toFixed(1)}px,${(q.y - ch * q.s / 2 - 30).toFixed(1)}px) rotate(${left ? -5 : 5}deg) scale(${mix(0.6, 1, o)})`;
    }
  };
  cards.forEach((c, i) => { c.style.zIndex = i; });
  measure();
  addEventListener("resize", measure);
  document.fonts.ready.then(measure);
  start = performance.now();
  whileSeen(film, draw);
  // the cards also move on when dragged or swiped left and right
  if (!still) sideways(stage, { section: film, lenis: () => lenis, pace: () => (small ? 2.4 : 1.2) });
}

// --- project banner -------------------------------------------------------------
const feature = $(".feature");
if (feature) {
  const slides = $$(".slide", feature), picks = $$(".pick button", feature);
  let now = 0;
  const go = (n) => {
    now = (n + slides.length) % slides.length;
    slides.forEach((s, i) => { s.classList.toggle("on", i === now); s.inert = i !== now; });
    picks.forEach((b, i) => b.setAttribute("aria-pressed", i === now));
  };
  picks.forEach((b, i) => b.addEventListener("click", () => go(i)));
  $$("[data-by]", feature).forEach((b) => b.addEventListener("click", () => go(now + +b.dataset.by)));
  // one swipe, drag or trackpad push, one project
  let far = 0, wait = 0, rest = 0;
  sweep($(".slides", feature), (dx, how) => {
    if (how === "drag") { far += dx; return; }
    const t = performance.now(), fresh = t - rest > 160; rest = t;
    if (fresh) { far = 0; wait = 0; }
    far += dx;
    if (!wait && Math.abs(far) > 40) { wait = 1; go(now - Math.sign(far)); far = 0; }
  }, () => { if (Math.abs(far) > 40) go(now - Math.sign(far)); far = 0; });
}

// --- two waves made of every screen ------------------------------------------------
const waves = $(".waves");
if (waves) {
  const { tile, cols, count } = waves.dataset, sheet = new Image();
  const rows = $$(".wave", waves).map((el, k) => {
    const c = el.appendChild(document.createElement("canvas")), g = c.getContext("2d");
    const size = () => { const d = Math.min(2, devicePixelRatio); c.width = el.clientWidth * d; c.height = el.clientHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    size();
    // only a new width: a phone's address bar hiding is a resize too
    let was = innerWidth;
    addEventListener("resize", () => { if (innerWidth === was) return; was = innerWidth; size(); paint(performance.now()); });
    const o = { el, g, k, off: 0 };
    // each row can be pushed along by hand
    sweep(el, (dx) => { o.off -= dx * (k ? -1 : 1); if (still) paint(performance.now()); });
    return o;
  });
  const paint = (now) => {
    if (!sheet.complete || !sheet.naturalWidth) return;
    const t = still ? 0 : now / 1000;
    for (const { el, g, k, off } of rows) {
      const W = el.clientWidth, H = el.clientHeight, s = W > 760 ? 76 : 54, step = s * 1.22, dir = k ? -1 : 1, shift = t * 26 + off, half = count / 2;
      g.clearRect(0, 0, W, H);
      const first = Math.floor(shift / step);
      for (let j = -1; j <= W / step + 1; j++) {
        const n = first + j, x = (n * step - shift), id = (((((n % half) + half) % half) * 2 + k) * 37) % count;
        const X = dir > 0 ? x : W - x - s, y = H / 2 - s / 2 + Math.sin(X / 170 + t * 0.7 + k * 2) * (H - s) * 0.44, a = Math.cos(X / 170 + t * 0.7 + k * 2) * 0.16;
        g.save(); g.translate(X + s / 2, y + s / 2); g.rotate(a); g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * 0.24); g.clip();
        g.drawImage(sheet, (id % cols) * tile, Math.floor(id / cols) * tile, tile, tile, -s / 2, -s / 2, s, s); g.restore();
      }
    }
  };
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { sheet.src = "tiles.avif"; o.disconnect(); } }, { rootMargin: "900px" }).observe(waves);
  sheet.onload = () => paint(performance.now());
  if (!still) whileSeen(waves, paint);
}

// --- icons that drop into the band and can be thrown ----------------------------------
const band = $(".band");
if (band) {
  const els = $$(".balls span", band);
  let W, H, d, held = null, live = false;
  const size = () => { W = band.clientWidth; H = band.clientHeight; d = clamp(W * 0.09, 58, 124); band.style.setProperty("--d", `${d}px`); };
  size(); addEventListener("resize", size);
  const b = els.map((el, i) => ({ el, x: 0, y: 0, vx: (i % 2 ? 1 : -1) * 60, vy: 0, a: 0 }));
  const drop = () => b.forEach((o, i) => { o.x = W * (0.08 + 0.84 * ((i * 0.37) % 1)); o.y = -d * (1 + i * 0.9); });
  drop();
  const step = (dt) => {
    const r = d / 2;
    for (const o of b) {
      if (o === held) continue;
      o.vy += 2200 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
      if (o.x < r) { o.x = r; o.vx = Math.abs(o.vx) * 0.5; } else if (o.x > W - r) { o.x = W - r; o.vx = -Math.abs(o.vx) * 0.5; }
      if (o.y > H - r) { o.y = H - r; o.vy = o.vy > 90 ? -o.vy * 0.42 : 0; o.vx *= 0.985; }
    }
    for (let n = 0; n < 3; n++) for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
      const p = b[i], q = b[j]; let dx = q.x - p.x, dy = q.y - p.y; const l = Math.hypot(dx, dy) || 1;
      if (l >= d) continue;
      dx /= l; dy /= l; const push = (d - l) / 2;
      if (p !== held) { p.x -= dx * push; p.y -= dy * push; } if (q !== held) { q.x += dx * push; q.y += dy * push; }
      const v = (q.vx - p.vx) * dx + (q.vy - p.vy) * dy;
      if (v < 0) { const e = v * 0.7; p.vx += dx * e; p.vy += dy * e; q.vx -= dx * e; q.vy -= dy * e; }
    }
    for (const o of b) { o.x = clamp(o.x, r, W - r); if (o.y > H - r) o.y = H - r; }
  };
  const show = () => b.forEach((o) => { o.a += o.vx * 0.016 / (d / 2); o.el.style.transform = `translate3d(${(o.x - d / 2).toFixed(1)}px,${(o.y - d / 2).toFixed(1)}px,0) rotate(${o.a.toFixed(3)}rad)`; });
  if (still) { for (let i = 0; i < 900; i++) step(1 / 120); b.forEach((o) => { o.vx = 0; }); show(); }
  else {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) live = true; }, { threshold: 0.45 }).observe(band);
    show();
    whileSeen(band, (_, dt) => { if (!live) return; for (let i = 0; i < 3; i++) step(dt / 3000); show(); });
    let px, py, pt;
    b.forEach((o) => o.el.addEventListener("pointerdown", (e) => { held = o; o.vx = o.vy = 0; o.el.setPointerCapture(e.pointerId); px = e.clientX; py = e.clientY; pt = e.timeStamp; }));
    addEventListener("pointermove", (e) => { if (!held) return; const s = Math.max(8, e.timeStamp - pt) / 1000; held.x += e.clientX - px; held.y += e.clientY - py; held.vx = clamp((e.clientX - px) / s, -1800, 1800); held.vy = clamp((e.clientY - py) / s, -1800, 1800); px = e.clientX; py = e.clientY; pt = e.timeStamp; });
    for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { held = null; });
  }
}

// --- full size screens on the case study pages --------------------------------------------
const view = $(".view");
if (view) {
  const list = $$(".all button"), img = $("img", view), frame = $(".frame", view);
  let at = 0;
  const show = (n) => {
    at = (n + list.length) % list.length;
    const { id, w, kind } = list[at].dataset, label = $("span", list[at]).textContent;
    const thumb = $("img", list[at]);
    img.width = thumb.width; img.height = thumb.height;
    img.src = `s/${id}-${w}.webp`; img.alt = label; view.dataset.kind = kind; frame.scrollTop = 0;
    $("p", view).textContent = `${label}, ${at + 1} of ${list.length}`;
  };
  list.forEach((b, i) => b.addEventListener("click", () => { show(i); view.showModal(); }));
  $$("[data-by]", view).forEach((b) => b.addEventListener("click", () => show(at + +b.dataset.by)));
  $(".shut", view).addEventListener("click", () => view.close());
  frame.addEventListener("click", (e) => { if (e.target === frame) view.close(); });
  let x0 = null, y0 = 0;
  frame.addEventListener("touchstart", (e) => { x0 = e.touches.length > 1 ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  frame.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const d = e.changedTouches[0].clientX - x0, v = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(v)) show(at + (d < 0 ? 1 : -1));
  }, { passive: true });
  view.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
}

// --- light and dark -------------------------------------------------------------------
document.querySelector(".mode").addEventListener("click", () => {
  const { classList } = document.documentElement;
  classList.add("turning");
  const night = classList.toggle("night");
  document.querySelector("[name=theme-color]").content = night ? "#151516" : "#fafafa";
  try { localStorage.theme = night ? "dark" : "light"; } catch {}
  setTimeout(() => classList.remove("turning"), 500);
});
