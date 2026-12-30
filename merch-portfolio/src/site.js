import Lenis from "lenis";
import { globe } from "./globe.js";
import { sideways } from "./sideways.js";

const root = document.documentElement, $ = (q, o = document) => o.querySelector(q), $$ = (q, o = document) => [...o.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, wide = matchMedia("(min-width: 761px)");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), span = (x, a, b) => clamp((x - a) / (b - a)), ease = (t) => t * t * (3 - 2 * t);

// --- one clock for the whole page: each moving part runs only while its section is on screen ---
const parts = [];
let vw = innerWidth, vh = innerHeight, last = 0;
const part = (el, o) => parts.push({ el, ...o });
const measure = () => { for (const p of parts) { const r = p.el.getBoundingClientRect(); p.top = r.top + scrollY; p.height = r.height; p.size?.(p); } };
const lenis = still ? null : new Lenis({ lerp: 0.11, anchors: { offset: 0 } });
const frame = (now) => {
  requestAnimationFrame(frame);
  lenis?.raf(now);
  const y = scrollY, dt = Math.min(50, now - last) / 1000; last = now;
  for (const p of parts) if (p.top < y + vh * 1.05 && p.top + p.height > y - vh * 0.05) p.run(y - p.top, dt, now / 1000, p);
};

// --- colour and copying ---
$(".mode").onclick = () => {
  root.classList.add("turning");
  const light = root.classList.toggle("light");
  $("[name=theme-color]").content = light ? "#e9e8e3" : "#0a0a0a";
  try { localStorage.theme = light ? "light" : "dark"; } catch {}
  dispatchEvent(new Event("mode"));
  setTimeout(() => root.classList.remove("turning"), 700);
};
$$("[data-copy]").forEach((b) => (b.onclick = async () => {
  const s = $("span", b), was = b.dataset.copy;
  try { await navigator.clipboard.writeText(was); s.textContent = "Copied"; } catch { getSelection().selectAllChildren(s); return; }
  setTimeout(() => (s.textContent = was), 1600);
}));

// --- the globe ---
const hero = $(".hero");
if (hero) {
  const { tiles } = JSON.parse($("#data").textContent), tip = $(".tip", hero), title = $("h1", hero);
  const px = Math.max(vw, vh) * Math.min(devicePixelRatio, 1.5), size = px > 1700 ? "l" : px > 1100 ? "m" : "s";
  const g = globe($(".globe", hero), `globe-${size}`, still);
  if (!g) hero.classList.add("flat");
  else {
    let held = null, moved = 0, mouse = null;
    const colour = () => g.colour(getComputedStyle(root).getPropertyValue("--bg").trim()); colour(); addEventListener("mode", colour);
    part(hero, {
      size: () => { const r = title.getBoundingClientRect(), w = Math.max(...$$("span", title).map((q) => q.offsetWidth)); g.size(vw, vh, parseFloat(getComputedStyle(hero).height), w, r.height); },
      run: (y, dt) => {
        g.draw(dt);
        if (!mouse || held) return;
        const n = g.hit(mouse.x, mouse.y + y); const box = title.getBoundingClientRect(), half = g.wide() / 2 + 20, clash = Math.abs(mouse.y + 34 - box.top - box.height / 2) < box.height / 2 + 30 && mouse.x + 160 > vw / 2 - half && mouse.x < vw / 2 + half;
        hero.classList.toggle("over", n >= 0); hero.classList.toggle("clear", clash);
        if (n >= 0) { tip.textContent = tiles[n][1]; tip.style.transform = `translate(${Math.min(mouse.x + 16, vw - 150)}px,${mouse.y + y + 18}px)`; }
      },
    });
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse") { mouse = { x: e.clientX, y: e.clientY }; g.look(e.clientX / vw - 0.5, e.clientY / vh - 0.5); }
      if (!held) return;
      const dx = e.clientX - held.x, dy = e.clientY - held.y; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { hero.classList.add("held"); g.push(dx, e.pointerType === "mouse" ? dy : 0, Math.max(8, e.timeStamp - held.t)); }
      held = { x: e.clientX, y: e.clientY, t: e.timeStamp };
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { mouse = null; hero.classList.remove("over"); });
    hero.addEventListener("pointerdown", (e) => { if (e.button) return; held = { x: e.clientX, y: e.clientY, t: e.timeStamp }; moved = 0; g.grab(true); });
    hero.addEventListener("wheel", (e) => { if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); e.lenisStopPropagation = true; g.push(-e.deltaX, 0, 16); }, { passive: false });
    const drop = () => { held = null; hero.classList.remove("held"); g.grab(false); };
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    hero.addEventListener("click", (e) => { if (moved > 8) return; const n = g.hit(e.clientX, e.clientY + scrollY); if (n >= 0) location.href = tiles[n][0]; });
  }
}

// --- the wall of garments: it turns to face you while the prints land one after another ---
const wall = $(".wall");
if (wall) {
  const cards = $$("a", wall), lays = cards.map((c) => $(".lay", c)), was = []; let tops = [], done = null;
  const lift = (i, t) => { const v = t.toFixed(3); if (was[i] !== v) { was[i] = v; lays[i].style.setProperty("--t", v); } };
  let on = null, mx = 50, my = 40, tx = 50, ty = 40;
  const aim = (e) => { const r = on.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width) * 100; ty = clamp((e.clientY - r.top) / (r.width * 1.25)) * 100; };
  // Only the garment being looked at is clipped: clipping all ten at once redraws the whole wall.
  cards.forEach((c, i) => {
    for (const n of ["pointerenter", "focus"]) c.addEventListener(n, () => lays[i].classList.add("held"));
    c.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; on = c; aim(e); mx = tx; my = ty; });
    c.addEventListener("pointermove", (e) => { if (on === c) aim(e); }, { passive: true });
    c.addEventListener("pointerleave", () => { if (on === c) on = null; });
  });
  if (still) wall.classList.add("done");
  else part($(".run"), {
    size: () => { tops = cards.map((c) => c.offsetTop - cards[0].offsetTop); was.length = 0; },
    run: (y, dt, now, p) => {
      if (!wide.matches) { cards.forEach((c, i) => lift(i, 1 - ease(span(y + vh - tops[i], vh * 0.12 + (i % 2) * vh * 0.05, vh * 0.52 + (i % 2) * vh * 0.05)))); return; }
      if (on) { const k = 1 - 0.002 ** dt; mx += (tx - mx) * k; my += (ty - my) * k; const l = $(".lay", on).style; l.setProperty("--mx", `${mx.toFixed(2)}%`); l.setProperty("--my", `${my.toFixed(2)}%`); }
      const s = y / (p.height - vh);
      wall.style.setProperty("--tilt", (1 - ease(span(s, -0.15, 0.8))).toFixed(4));
      const end = s > 0.93; if (end !== done) { done = end; wall.classList.toggle("done", end); if (!end) lays.forEach((l) => l.classList.remove("held")); }
      lays.forEach((_, i) => lift(i, 1 - ease(span(s, 0.3 + i * 0.03, 0.62 + i * 0.03))));
    },
  });
}

// --- the print comes apart into its inks and back ---
const inks = $(".inks"), stack = $(".stack");
if (inks) {
  if (still) stack.style.setProperty("--t", 0.9);
  else part(inks, { run: (y, dt, now, p) => { const s = y / (p.height - vh); stack.style.setProperty("--t", (ease(span(s, -0.35, 0.4)) * (1 - ease(span(s, 0.72, 1.25)))).toFixed(4)); } });
}

// --- close-ups: the curved wall turns with the page ---
const near = $(".near");
if (near && !still) {
  near.classList.add("curve");
  const arc = $(".arc", near), step = () => (wide.matches ? 15 : 17), last = $$("a", arc).length - 1;
  part(near, { run: (y, dt, now, p) => { const s = span(y / (p.height - vh), -0.55, 1.06), n = 0.4 + s * (last - 0.8); arc.style.transform = `rotateY(${(n * step()).toFixed(3)}deg)`; } });
}

// --- the pinned scenes also move when swiped, dragged or pushed left and right ---
if (!still) for (const s of $$(".run, .inks, .near.curve")) {
  const pin = $(".pin", s), arc = $(".arc", s), o = { section: s, lenis: () => lenis, on: () => getComputedStyle(pin).position === "sticky" };
  // on the curved wall a picture stays under the finger
  if (arc) o.pace = o.swipe = () => ((s.offsetHeight - vh) * 1.61) / (($$("a", arc).length - 1.8) * arc.offsetWidth * 1.03);
  sideways(pin, o);
}

// --- project page: the design is printed onto the blank garment ---
const press = $(".press");
if (press) {
  const input = $("input", press), set = (v) => { press.style.setProperty("--p", `${v}%`); press.classList.toggle("full", v > 99.5); }; let mine = false;
  input.oninput = () => { mine = true; set(input.value); };
  if (!still) {
    set(0); input.value = 0;
    const ready = Promise.all($$("img", press).map((i) => i.decode().catch(() => {})));
    Promise.race([ready, new Promise((r) => setTimeout(r, 5000))]).then(() => {
      const from = performance.now() + 450, go = (now) => { if (mine) return; const t = clamp((now - from) / 1700), v = ease(t) * 100; set(v); input.value = v; if (t < 1) requestAnimationFrame(go); };
      requestAnimationFrame(go);
    });
  }
}

// --- larger pictures ---
const viewer = $(".viewer");
if (viewer) {
  const img = $("img", viewer), line = $("p", viewer), list = $$("[data-big]"); let n = 0;
  const show = (i) => { n = (i + list.length) % list.length; img.src = `${list[n].dataset.big}.avif`; img.alt = list[n].dataset.name; line.textContent = `${list[n].dataset.name}, ${n + 1} of ${list.length}`; };
  img.onerror = () => { if (img.src.endsWith(".avif")) img.src = img.src.replace(".avif", ".webp"); };
  list.forEach((b, i) => (b.onclick = () => { show(i); viewer.showModal(); lenis?.stop(); root.style.overflow = "hidden"; }));
  viewer.addEventListener("close", () => { lenis?.start(); root.style.overflow = ""; list[n].focus({ preventScroll: true }); });
  $(".x", viewer).onclick = () => viewer.close(); $(".prev", viewer).onclick = () => show(n - 1); $(".nxt", viewer).onclick = () => show(n + 1);
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(n + 1); if (e.key === "ArrowLeft") show(n - 1); });
  let x0; viewer.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true }); viewer.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(n + (d < 0 ? 1 : -1)); }, { passive: true });
}

// --- start ---
const io = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$("h2").forEach((h) => io.observe(h));
measure(); requestAnimationFrame(frame);
document.fonts.ready.then(measure); addEventListener("load", measure);
new ResizeObserver(() => { clearTimeout(measure.t); measure.t = setTimeout(measure, 150); }).observe(document.body);
// On phones the address bar changes only the height; that must not redraw anything.
let was = vw; addEventListener("resize", () => { if (innerWidth === was && !wide.matches) return; was = vw = innerWidth; vh = innerHeight; measure(); });
