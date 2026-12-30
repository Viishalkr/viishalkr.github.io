import Lenis from "lenis";
import { sideways } from "./sideways.js";

const root = document.documentElement, $ = (q, o = document) => o.querySelector(q), $$ = (q, o = document) => [...o.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = matchMedia("(min-width: 761px)");
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (x, a, b) => clamp((x - a) / (b - a));
const ease = (t) => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;
const data = $("#data") && JSON.parse($("#data").textContent);

// --- one clock for the whole page -------------------------------------------------
// Every moving part registers here with the section it belongs to and only runs while that section is on screen.
const parts = [];
let vw = innerWidth, vh = innerHeight, tall = Infinity;
const part = (el, o) => { const p = { el, on: false, ...o }; parts.push(p); return p; };
const measure = () => { tall = root.scrollHeight; for (const p of parts) { const r = p.el.getBoundingClientRect(); p.top = r.top + scrollY; p.height = r.height; p.size?.(p); } };
const lenis = still ? null : new Lenis({ lerp: 0.11, anchors: { offset: 0 } });
let last = 0;
const frame = (now) => {
  requestAnimationFrame(frame);
  lenis?.raf(now);
  const y = scrollY, dt = Math.min(50, now - last) / 1000; last = now;
  root.classList.toggle("past", y > vh * 0.42);
  root.classList.toggle("last", y > tall - vh * 1.45);
  for (const p of parts) if (p.top < y + vh * 1.05 && p.top + p.height > y - vh * 0.05) p.run(y - p.top, dt, now / 1000, p);
};
// Pinned scenes also move when swiped, dragged or pushed left and right.
if (!still) for (const s of $$(".hero, .field")) { const pin = $(".pin", s); if (pin) sideways(pin, { section: s, lenis: () => lenis }); }
const fit = (canvas, most = 1.5) => {
  const d = Math.min(devicePixelRatio, most), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * d; canvas.height = h * d;
  const c = canvas.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0);
  return { c, w, h };
};
const seen = (els, cls, margin = "0px 0px -18% 0px") => {
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); } }), { rootMargin: margin });
  els.forEach((e) => io.observe(e));
};

// --- colour, copying, changing words ------------------------------------------------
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
$$("[data-words]").forEach((p) => {
  const list = p.dataset.words.split("|"), b = $("b", p); let i = 0;
  const ruler = Object.assign(document.createElement("b"), { style: "position:absolute;visibility:hidden" });
  if (still) return;
  setInterval(() => {
    if (document.hidden) return;
    p.classList.add("off");
    setTimeout(() => {
      i = (i + 1) % list.length;
      p.append(ruler); ruler.textContent = list[i];
      b.textContent = list[i]; ruler.remove();
      p.classList.remove("off");
    }, 360);
  }, 2300);
});

// --- menu width --------------------------------------------------------------------
{ const l = $(".links"); if (l) $(".swap").style.setProperty("--w1", `${l.offsetWidth}px`); }

// --- opening sheet -----------------------------------------------------------------
const sheet = $(".sheet");
const swirlImage = data && Object.assign(new Image(), { src: "swirl.avif" });
if (sheet && !still) {
  const count = $("i", sheet), t0 = performance.now();
  const ready = Promise.race([Promise.all([document.fonts.ready, swirlImage.decode().catch(() => {})]), new Promise((r) => setTimeout(r, 4500))]);
  let done = false; ready.then(() => (done = true));
  let shown = 0;
  const step = () => {
    shown = Math.min(shown + (done ? 9 : 1.2), done ? 100 : 92);
    count.textContent = `${Math.round(shown)}%`;
    if (shown < 100 || performance.now() - t0 < 750) return requestAnimationFrame(step);
    const from = performance.now(), most = Math.hypot(vw, vh) / Math.max(vw, vh) * 62;
    const open = (now) => {
      const t = clamp((now - from) / 1100);
      sheet.style.setProperty("--hole", `${mix(-20, most, t * t * t * (t * (6 * t - 15) + 10))}vmax`);
      if (t < 1) requestAnimationFrame(open); else sheet.remove();
    };
    requestAnimationFrame(open);
  };
  scrollY > vh * 0.5 || location.hash ? sheet.remove() : requestAnimationFrame(step);
}

// --- swirl of every mockup -----------------------------------------------------------
// Cards sit on spiral arms where size grows with distance, so neighbours keep the same
// gap in proportion all the way out and never touch.
if ($(".hero")) {
  const canvas = $(".swirl"), title = $(".title"), rects = data.swirl;
  let g, box = [0, 0], turn = 0, mx = 0, my = 0, px = 0, py = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / vw - 0.5; my = e.clientY / vh - 0.5; }, { passive: true });
  const ARMS = 7, STEP = 0.36, GROW = 0.3;
  part($(".hero"), {
    size: () => { g = fit(canvas); box = [$("h1", title).offsetWidth / 2, title.lastElementChild.offsetTop + title.lastElementChild.offsetHeight - g.h / 2]; },
    run: (y, dt) => {
      if (!g) return;
      const { c, w, h } = g, p = clamp(y / (vh * 0.95)), tall = h > w;
      turn += still ? 0 : dt * (0.16 + p * 0.5);
      px += (mx - px) * 0.06; py += (my - py) * 0.06;
      c.clearRect(0, 0, w, h);
      title.style.opacity = 1 - span(p, 0.12, 0.5); title.style.transform = `scale(${1 - span(p, 0, 0.6) * 0.16})`;
      title.style.visibility = p > 0.55 ? "hidden" : "";
      const show = 1 - span(p, 0.5, 1);
      if (!show || !swirlImage.complete || !swirlImage.naturalWidth) return;
      const ex = tall ? h * 0.36 : w * 0.5, ey = tall ? h * 0.5 : Math.max(h * 0.5, w * 0.3), start = tall ? 0.46 : 0.5;
      const whole = Math.floor(turn), part = turn - whole, zoom = 1 + p * 0.25;
      const far = Math.log(1.5 / start) / GROW;
      for (let k = Math.ceil(far); k >= 0; k--) for (let a = 0; a < ARMS; a++) {
        const n = (((a * 7 + (k - whole) * 3) % rects.length) + rects.length) % rects.length, r = rects[n];
        for (let ghost = 3; ghost >= 0; ghost--) {
          const s = k + part - ghost * 0.085; if (s < 0) continue;
          const d = start * Math.exp(s * GROW), ang = (a / ARMS) * Math.PI * 2 + s * STEP - 0.6;
          const near = span(s, 0.1, 1), edge = 1 - span(d, 1.2, 1.5), size = d * Math.min(ex, ey * 1.25) * 0.3 / 280 * zoom;
          const clear = Math.max((Math.abs(Math.cos(ang) * d * ex) - box[0]) / (size * 150) - 0.9, (Math.abs(Math.sin(ang) * d * ey) - box[1]) / (size * 150) - 0.9);
          const alpha = show * near * edge * clamp(clear * 1.6) * (ghost ? 0.2 / ghost : 0.94); if (alpha < 0.01) continue;
          c.globalAlpha = alpha;
          c.save();
          c.translate(w / 2 + Math.cos(ang) * d * ex * zoom - px * 46 * d, h / 2 + Math.sin(ang) * d * ey * zoom - py * 46 * d);
          c.rotate(Math.sin(ang * 1) * 0.16 + (a % 2 ? 0.1 : -0.12));
          c.drawImage(swirlImage, r[0], r[1], r[2], r[3], (-r[2] * size) / 2, (-r[3] * size) / 2, r[2] * size, r[3] * size);
          c.restore();
        }
      }
      c.globalAlpha = 1;
    },
  });
}

// --- scattered pictures, the menu, and the picture that is lifted out -------------------
const field = $(".field");
if (field) {
  const tiles = $$(".tile", field), a = $(".mid.a", field), b = $(".mid.b", field), menu = $(".menu", field), lift = $(".t4", field), dot = $("i", menu);
  const says = [$(".say", a), $(".say", b)];
  let spot, mids;
  part(field, {
    size: () => {
      spot = { x: lift.offsetLeft, y: lift.offsetTop, w: lift.offsetWidth, h: lift.offsetHeight };
      mids = tiles.map((t) => [t.offsetLeft + t.offsetWidth / 2 - vw / 2, t.offsetTop + t.offsetHeight / 2 - vh / 2]);
    },
    run: (y, dt, now, p) => {
      if (!spot) return;
      const s = clamp(y / (p.height - vh), -0.3, 1), big = wide.matches;
      const come = ease(span(s, -0.02, 0.13)), hold = span(s, 0.68, 0.78), swap = span(s, 0.33, 0.45);
      tiles.forEach((t, i) => {
        const depth = +t.dataset.depth, mine = t === lift && big;
        const dx = mids[i][0] * (come - 1) * 0.42, dy = mids[i][1] * (come - 1) * 0.42 - (mine ? 0 : s * depth * vh * (big ? 0.11 : 0.04));
        const scale = mix(0.62, 1, come) * (mine ? 1 + ease(hold) * 0.08 : 1);
        t.style.transform = `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
        t.style.opacity = mine ? come : (come * (1 - (big ? hold * 0.84 : 0))).toFixed(3);
      });
      a.style.opacity = span(s, 0.03, 0.1) * (1 - span(swap, 0, 0.45)); a.style.visibility = +a.style.opacity ? "" : "hidden";
      b.style.opacity = span(swap, 0.5, 1) * (1 - (big ? hold * 0.7 : 0)); b.style.visibility = +b.style.opacity ? "" : "hidden";
      a.style.transform = `translateY(${-span(swap, 0, 0.5) * 30}px)`;
      if (s > 0.04) says[0].classList.add("in"); if (swap > 0.5) says[1].classList.add("in"); else says[1].classList.remove("in");
      if (big) {
        const m = ease(span(s, 0.72, 0.8)), go = ease(span(s, 0.8, 0.9)), x = spot.x + spot.w * 0.42, top = spot.y + spot.h * 0.4;
        menu.style.opacity = m * (1 - span(s, 0.975, 1));
        menu.style.transform = `translate3d(${x}px,${top + (1 - m) * 14}px,0)`;
        dot.style.transform = `translate3d(${mix(-26, 128, go)}px,${mix(-22, 116, go)}px,0)`;
        menu.classList.toggle("hot", go > 0.85);
      }
    },
  });
  // The lifted picture flies from one place on the page to the next.
  const flyer = $(".flyer"), slot = (n) => $(`[data-slot="${n}"]`);
  const flights = [[lift, slot("fly-b1"), 1.08], [slot("fly-a2"), slot("fly-b2"), 1]].map(([from, to, grow]) => ({ from, to, grow, img: null, now: -1 }));
  const at = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const show = (f, state) => {
    if (f.now === state) return; f.now = state;
    $("img", f.from).style.visibility = state > 0 ? "hidden" : ""; $("img", f.to).style.visibility = state === 1 || state === 9 ? "" : "hidden";
    f.from.classList.toggle("out", state > 0); if (f.to.closest(".rows")) f.to.classList.toggle("out", state < 1);
    if (f === flights[1] && state === 1) $(".scan").classList.add("lit");
    if (state === 0.5) { flyer.replaceChildren($("picture", f.to).cloneNode(true)); Object.assign($("img", flyer), { loading: "eager" }).style.visibility = "inherit"; }
  };
  const area = part($(".set"), {
    size: (p) => {
      p.top -= vh; p.height = $(".tags").getBoundingClientRect().bottom + scrollY - p.top;
      flights[0].a = field.getBoundingClientRect().bottom + scrollY - vh; const s1 = at(flights[0].to); flights[0].b = s1.y + scrollY - vh * 0.5;
      const f = at(flights[1].from), t = at(flights[1].to); flights[1].a = f.y + scrollY - vh * 0.42; flights[1].b = t.y + t.h / 2 + scrollY - vh * 0.5;
    },
    run: () => {
      let any = false;
      for (const f of flights) {
        if (!wide.matches || still) { if (f.now !== 9) { f.now = 9; for (const e of [f.from, f.to]) { $("img", e).style.visibility = ""; e.classList.remove("out"); } } continue; }
        const t = span(scrollY, f.a, f.b);
        if (t <= 0 || t >= 1) { show(f, t <= 0 ? 0 : 1); continue; }
        show(f, 0.5); any = true;
        const a = at(f.from), b = at(f.to), e = ease(t), w = mix(a.w, b.w, e);
        // it crosses to its side first, while the next headline is still below, then drops into place
        const first = f === flights[0], x = mix(a.x, b.x, first ? ease(span(t, 0, 0.5)) : e);
        const y = first ? mix(mix(spot.y, vh * 0.3, ease(span(t, 0, 0.4))), b.y, ease(span(t, 0.35, 1))) : mix(a.y, b.y, ease(e));
        flyer.style.width = `${b.w}px`; flyer.style.height = `${b.h}px`;
        flyer.style.transform = `translate3d(${x}px,${y}px,0) scale(${w / b.w})`;
      }
      flyer.style.visibility = any ? "visible" : "hidden";
    },
  });
  const scan = $(".scan"); if (!wide.matches || still) seen([scan], "lit", "0px 0px -42% 0px");
}

// --- search --------------------------------------------------------------------------
const find = $(".find");
if (find) {
  const box = $("input", find), hits = $$(".hits a", find), none = $(".none", find);
  // x, y, width, height of the six places round the search box, and the corner a picture leans to.
  const PLACES = [[0, 6, 31, 34, "100% 100%"], [34.5, 0, 31, 41, "50% 100%"], [69, 12, 31, 31, "0 100%"], [0, 45, 31, 38, "100% 0"], [34.5, 60, 31, 40, "50% 0"], [69, 48, 31, 38, "0 0"]];
  let typed = false, timer;
  const go = () => {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    let list = hits.filter((a) => words.every((w) => a.dataset.k.includes(w)));
    if (!words.length) list = hits.filter((_, i) => i % 9 === 4);
    list = list.slice(0, 6);
    // the widest pictures get the widest places
    hits.forEach((a) => { const k = list.indexOf(a); if (k < 0) { a.hidden = true; return; } const [x, y, w, h, al] = PLACES[k]; a.style.cssText += `;--x:${x}%;--y:${y}%;--wd:${w}%;--ht:${h}%;--al:${al};--k:${k}`; a.hidden = false; });
    none.hidden = list.length > 0;
  };
  box.value = "same again"; go();
  box.addEventListener("input", (e) => { if (e.isTrusted) { typed = true; clearTimeout(timer); } go(); });
  box.addEventListener("focus", () => { if (!typed) { typed = true; clearTimeout(timer); box.select(); } });
  addEventListener("keydown", (e) => { if (e.key === "/" && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); box.focus({ preventScroll: true }); box.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" }); } });
  const list = ["red light", "poster", "tag", "phone", "tins", "same again"]; let n = 0;
  const type = (w, i) => {
    if (typed) return;
    box.value = w.slice(0, i);
    if (i === w.length) { go(); timer = setTimeout(() => wipe(), 3200); } else timer = setTimeout(() => type(w, i + 1), 85);
  };
  const wipe = () => { if (typed) return; if (!box.value) { timer = setTimeout(() => type(list[n++ % list.length], 1), 200); return; } box.value = box.value.slice(0, -1); timer = setTimeout(wipe, 32); };
  if (!still) new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting && !typed) timer = setTimeout(wipe, 2600); }, { threshold: 0.4 }).observe($(".cloud", find));
}

// --- star dome and the row you can drag -------------------------------------------------
const world = $(".world");
if (world) {
  const canvas = $(".stars", world), wave = $(".wave", world), cards = $$("a", wave);
  let g, ink, cw, pos = 0, speed = 0, held = null, moved = 0;
  const N = 420, stars = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N, h = u * 0.98, a = i * 2.39996 + (i % 7) * 0.35; return { a, h, r: Math.sqrt(1 - h * h), s: 0.5 + ((i * 7919) % 100) / 90, b: ((i * 104729) % 100) / 100 }; });
  const dark = () => (ink = getComputedStyle(root).getPropertyValue("--ink")); dark(); addEventListener("mode", dark);
  const place = () => {
    const gap = cw * 1.32, all = gap * cards.length;
    cards.forEach((c, i) => {
      const x = ((((i * gap + pos + all / 2) % all) + all) % all) - all / 2;
      const off = Math.abs(x) / (vw / 2), size = clamp(1.06 - Math.max(0, off - 0.3) * 0.62, 0.3, 1);
      const y = cw * (0.24 + Math.sin(x / gap * Math.PI / 1.6 + 0.5) * 0.2);
      c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${size.toFixed(3)})`;
      c.style.visibility = Math.abs(x) > vw / 2 + cw ? "hidden" : "";
    });
  };
  part(world, {
    size: () => { g = fit(canvas); cw = cards[0].offsetWidth; place(); },
    run: (y, dt, now) => {
      if (!g) return;
      const { c, w, h } = g, R = Math.min(w * 0.44, h * 0.86), cy = h * 0.97;
      c.clearRect(0, 0, w, h); c.fillStyle = ink;
      for (const s of stars) {
        const a = s.a + now * 0.035 + scrollY * 0.00025, front = Math.sin(a);
        c.globalAlpha = (0.16 + 0.5 * s.b) * (front > 0 ? 0.6 : 1) * (1 - s.h * 0.1) * span(s.h, 0.02, 0.22);
        c.fillRect(w / 2 + Math.cos(a) * s.r * R, cy - s.h * R + front * s.r * R * 0.13, s.s, s.s);
      }
      if (!held) { speed *= Math.pow(0.04, dt); pos += speed * dt - (still ? 0 : dt * 20); }
      place();
    },
  });
  wave.addEventListener("pointerdown", (e) => { if (e.button) return; held = { x: e.clientX, t: e.timeStamp }; moved = 0; speed = 0; });
  addEventListener("pointermove", (e) => {
    if (!held) return;
    const d = e.clientX - held.x, t = Math.max(8, e.timeStamp - held.t); moved += Math.abs(d);
    if (moved > 5) wave.classList.add("held");
    pos += d; speed = mix(speed, (d / t) * 1000, 0.35); held = { x: e.clientX, t: e.timeStamp };
  }, { passive: true });
  const drop = () => { held = null; wave.classList.remove("held"); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  wave.addEventListener("click", (e) => { if (moved > 8) e.preventDefault(); }, true);
  wave.addEventListener("dragstart", (e) => e.preventDefault());
  wave.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { pos -= e.deltaX; e.preventDefault(); e.lenisStopPropagation = true; } }, { passive: false });
  cards.forEach((c, i) => c.addEventListener("focus", () => { if (c.matches(":focus-visible")) { pos = -i * cw * 1.32; speed = 0; wave.scrollLeft = 0; world.scrollLeft = 0; } }));
}

// --- phone screens change on their own ----------------------------------------------------
const phone = $(".phone");
if (phone && !still) {
  const shots = $$("img", phone); let n = 0; shots.forEach((s) => (s.loading = "lazy"));
  phone.classList.add("run"); shots[0].classList.add("on");
  let near = false; new IntersectionObserver(([e]) => (near = e.isIntersecting)).observe(phone);
  setInterval(() => { if (!near || document.hidden) return; const next = (n + 1) % 4; if (!shots[next].complete) return; shots[n].classList.remove("on"); shots[n = next].classList.add("on"); }, 2600);
}

// --- the five logos as floating stones -------------------------------------------------------
const stones = $(".stones");
if (stones) new IntersectionObserver(async ([e], io) => {
  if (!e.isIntersecting) return; io.disconnect();
  try {
    const { start } = await import("./stones.js");
    const s = await start(stones, data.stones, { still, light: () => root.classList.contains("light") });
    const p = part($(".end"), { size: () => s.size(), run: (y, dt, now) => s.draw(now, clamp((y + vh) / (vh * 2)), mouse) });
    measure(); stones.classList.add("on"); void p;
  } catch (err) { console.warn("The floating logos could not start", err); }
}, { rootMargin: "250% 0px" }).observe(stones);
const mouse = { x: 0, y: 0 };
if (stones) addEventListener("pointermove", (e) => { mouse.x = e.clientX / vw - 0.5; mouse.y = e.clientY / vh - 0.5; }, { passive: true });

// --- project pages: playing with the logo idea --------------------------------------------------
const play = $(".play");
if (play) {
  const buttons = $$(".keys button", play), pick = (b) => buttons.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  let touched = false;
  const tour = (step, times, every) => { if (still) return; new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); let n = 1; const t = setInterval(() => { if (touched || n >= times) return clearInterval(t); step(n++); }, every); }, { threshold: 0.45 }).observe(play); };
  const glide = (input) => { if (still) { return; } new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); const from = performance.now() + 500; const go = (now) => { if (touched) return; const t = clamp((now - from) / 2600); input.value = ease(t) * +input.max; input.dispatchEvent(new Event("input")); if (t < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: 0.45 }).observe(play); };
  play.addEventListener("pointerdown", () => (touched = true)); play.addEventListener("keydown", () => (touched = true));
  const kinds = {
    awhile: () => {
      const hand = $(".hand", play), b = $(".read b", play), t = $(".read span", play);
      const set = (k) => { pick(k); hand.style.transform = `rotate(${k.dataset.v * 30}deg)`; b.textContent = k.dataset.v; t.textContent = k.dataset.t; };
      buttons.forEach((k) => (k.onclick = () => set(k))); set(buttons[0]); tour((n) => set(buttons[n]), 5, 1500);
    },
    ahem: () => {
      const em = $(".em", play), mark = $(".mark", play), line = $(".read", play);
      const set = (k) => { pick(k); const paid = k === buttons.at(-1); em.style.opacity = paid ? 0 : 1; mark.textContent = k.dataset.p; mark.style.transform = paid ? "translateX(-1545px)" : ""; line.textContent = k.dataset.m; };
      buttons.forEach((k) => (k.onclick = () => set(k))); set(buttons[0]); tour((n) => set(buttons[n]), 5, 1900);
    },
    "still-good": () => {
      const input = $("input", play), one = $(".one", play), two = $(".two", play), caps = $$(".cap", play);
      input.oninput = () => { const t = input.value / 100, k = ease(t); two.setAttribute("transform", `translate(${mix(74, 0, k)} ${mix(42, 0, k)}) rotate(${k * 180})`); one.setAttribute("transform", `translate(${mix(-74, 0, k)} ${mix(42, 0, k)})`); two.style.opacity = mix(0.35, 1, span(t, 0, 0.3)); caps.forEach((c) => (c.style.opacity = 1 - span(t, 0.72, 0.97))); };
      input.oninput(); if (still) { input.value = 100; input.oninput(); } glide(input);
    },
    "mag-6": () => {
      const input = $("input", play), pupil = $(".pupil", play), b = $(".read b", play), t = $(".read span", play), steps = JSON.parse(input.dataset.steps), canvas = $(".sky", play);
      let g; const sky = Array.from({ length: 900 }, (_, i) => [((i * 7919) % 1009) / 1009, ((i * 104729) % 997) / 997, 0.6 + ((i * 31) % 10) / 8]);
      const paint = () => { if (!g) return; const v = +input.value / 5, { c, w, h } = g; c.clearRect(0, 0, w, h); c.fillStyle = "#F6F2EF"; const n = 4 + Math.pow(v, 2) * 896; for (let i = 0; i < n; i++) { c.globalAlpha = clamp(n - i) * (0.25 + (i % 5) * 0.13); c.fillRect(sky[i][0] * w, sky[i][1] * h, sky[i][2], sky[i][2]); } };
      input.oninput = () => { const v = +input.value; pupil.setAttribute("r", mix(6, 40, v / 5)); const s = steps[Math.round(v)]; b.textContent = s[0]; t.textContent = s[1]; paint(); };
      part(play, { size: () => { g = fit(canvas); paint(); }, run() {} }); input.oninput(); glide(input);
    },
    samesy: () => {
      const logo = $(".flip", play), line = $(".read", play); let n = 0;
      const turn = () => { logo.style.transform = `rotate(${++n * 180}deg)`; line.textContent = "Turning."; setTimeout(() => (line.textContent = ["Same.", "Same again.", "Still the same.", "Same as before."][n % 4]), still ? 0 : 1250); };
      $(".turn", play).onclick = turn; tour(turn, 2, 1200);
    },
  };
  kinds[play.dataset.play]();
}

// --- viewer for the full project ------------------------------------------------------------------
const viewer = $(".viewer");
if (viewer) {
  const id = document.body.dataset.brand, img = $("img", viewer), line = $("p", viewer), pages = $$("[data-page]"); let n = 0;
  const url = (i) => `p/${id}-${pages[i].dataset.page}-1600.avif`;
  const show = (i) => { n = (i + pages.length) % pages.length; img.src = url(n); img.alt = `Page ${n + 1} of the project`; line.textContent = `${n + 1} of ${pages.length}`; new Image().src = url((n + 1) % pages.length); };
  img.onerror = () => { if (img.src.endsWith(".avif")) img.src = img.src.replace(".avif", ".webp"); };
  pages.forEach((b, i) => (b.onclick = () => { show(i); viewer.showModal(); lenis?.stop(); root.style.overflow = "hidden"; }));
  viewer.addEventListener("close", () => { lenis?.start(); root.style.overflow = ""; pages[n].focus({ preventScroll: true }); });
  $(".x", viewer).onclick = () => viewer.close(); $(".prev", viewer).onclick = () => show(n - 1); $(".nxt", viewer).onclick = () => show(n + 1);
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") show(n + 1); if (e.key === "ArrowLeft") show(n - 1); });
  let x0; viewer.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true }); viewer.addEventListener("touchend", (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(n + (d < 0 ? 1 : -1)); }, { passive: true });
}

// --- start ---------------------------------------------------------------------------------------
const heads = $$(".brand h2").filter((h) => !h.classList.contains("say")); heads.forEach((h) => h.classList.add("brand-in"));
seen([...heads, ...$$(".say").filter((h) => !h.closest(".field"))], "in", "0px 0px -8% 0px");
measure(); requestAnimationFrame(frame);
document.fonts.ready.then(measure); addEventListener("load", measure);
new ResizeObserver(() => { clearTimeout(measure.t); measure.t = setTimeout(measure, 150); }).observe(document.body);
// On phones the address bar changes only the height; that must not redraw anything.
let was = vw; addEventListener("resize", () => { if (innerWidth === was && !wide.matches) return; was = vw = innerWidth; vh = innerHeight; measure(); });
