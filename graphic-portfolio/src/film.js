// The opening film: one chain of designs on one path. It starts coiled round the
// wall of a well with the headline in the middle. Scrolling runs it round the wall
// and out, and it winds through the headline like a snake. Then it is gone, and
// one sentence has the screen to itself.
import { Vector2 } from "three/src/math/Vector2.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { Camera, Cards } from "./gl.js";

const COLS = 14;          // columns per card, so it can bend
const EDGE = 0.03;        // room around a card for its smooth edge, in card heights
const GAP = 0.055;        // gap between cards, in card heights
const EYE = 10;           // camera distance
const TAN = Math.tan((35 / 2) * (Math.PI / 180));
const COPIES = 3;         // the well is deeper than one ribbon

// Scroll, in screens.
const T = { flow: [0, 3.55], drain: [0.15, 0.95], front: 0.72, band: [1.3, 2.35], split: [2.65, 3.2], words: [3.4, 3.65], lit: [3.55, 4.5], out: [4.45, 5] };
const LENGTH = 5;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const span = (x, [a, b]) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);

export function startFilm({ ids, byId, src, calm, phone, busy, open }) {
  const $ = (q) => document.querySelector(q);
  const film = $("#film"), pin = $(".pin"), canvas = $("#gl"), root = document.documentElement;
  const N = ids.length;
  const ar = ids.map((id) => byId.get(id).w / byId.get(id).h);
  const at = [];          // centre of each card along the ribbon, in card heights
  let run = 0;
  for (const a of ar) { at.push(run + a / 2); run += a + GAP; }

  // --- screen text ----------------------------------------------------------
  const scenes = Object.fromEntries([...document.querySelectorAll("[data-scene]")].map((el) => [el.dataset.scene, el]));
  const l1 = $(".l1"), l2 = $(".l2"), sub = $(".sub"), hint = $(".hint");
  const lines = [l1, l2].map((el) => ({ el, ink: el.querySelector("b"), blurs: [] }));
  const words = $("#words");
  const wordSpans = [];
  const split = (node, strong) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 1) { split(child, true); continue; }
      child.replaceWith(...child.textContent.split(/(\s+)/).map((w) => {
        if (!w.trim()) return w;
        const s = document.createElement("span");
        s.textContent = w;
        wordSpans.push(s);
        return s;
      }));
    }
  };
  split(words);
  const show = (el, o) => {
    const v = o < 0.01 ? 0 : o > 0.99 ? 1 : +o.toFixed(3);
    if (el._o === v) return;
    el._o = v;
    el.style.opacity = v;
    el.style.visibility = v ? "visible" : "hidden";
  };
  // Two blurred copies of each headline line, drawn once: a soft one for when the
  // ribbon passes in front and a wide one for speed. Fading between pictures is
  // free; blurring live text this big made the page freeze.
  const smear = () => {
    const PAD = 90, S = 1.5;
    for (const line of lines) {
      line.blurs.forEach((b) => b.remove());
      const base = line.el.getBoundingClientRect(), walk = document.createTreeWalker(line.ink, NodeFilter.SHOW_TEXT), range = document.createRange();
      const letters = [];
      while (walk.nextNode()) {
        const node = walk.currentNode, style = getComputedStyle(node.parentElement);
        for (let i = 0; i < node.length; i++) {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (r.width && node.data[i].trim()) letters.push({ c: node.data[i], x: r.left - base.left, y: r.top - base.top, right: r.right - base.left, bottom: r.bottom - base.top, font: `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`, fill: style.color });
        }
      }
      const x0 = Math.min(...letters.map((l) => l.x)) - PAD, x1 = Math.max(...letters.map((l) => l.right)) + PAD;
      const y0 = Math.min(...letters.map((l) => l.y)) - PAD / 3, y1 = Math.max(...letters.map((l) => l.bottom)) + PAD / 3;
      const sheet = () => { const c = document.createElement("canvas"); c.width = (x1 - x0) * S; c.height = (y1 - y0) * S; const g = c.getContext("2d"); g.scale(S, S); return [c, g]; };
      const [sharp, g] = sheet();
      for (const l of letters) { g.font = l.font; g.fillStyle = l.fill; g.fillText(l.c, l.x - x0, l.y - y0 + g.measureText(l.c).fontBoundingBoxAscent); }
      const spread = (from, dx, dy, n) => {
        const [c, p] = sheet();
        let total = 0;
        for (let i = -n; i <= n; i++) total += Math.exp(-3 * (i / n) ** 2);
        p.globalCompositeOperation = "lighter";
        for (let i = -n; i <= n; i++) { p.globalAlpha = Math.exp(-3 * (i / n) ** 2) / total; p.drawImage(from, (dx * i) / n, (dy * i) / n, x1 - x0, y1 - y0); }
        return c;
      };
      line.blurs = [spread(spread(sharp, 7, 0, 7), 0, 7, 7), spread(spread(sharp, 16, 0, 8), 64, 0, 12)];
      for (const b of line.blurs) {
        b.setAttribute("aria-hidden", "true");
        Object.assign(b.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${y1 - y0}px` });
        line.el.append(b);
      }
    }
  };
  const fade = (el, o) => { o = +o.toFixed(3); if (el._o !== o) { el._o = o; el.style.opacity = o; } };
  const tone = (t) => { if (root.dataset.tone !== t) root.dataset.tone = t; };

  const haze = () => renderer.fog(root.classList.contains("night") ? [0.063, 0.067, 0.086] : [0.925, 0.922, 0.902]);

  // --- renderer -------------------------------------------------------------
  const vertex = `uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec2 local; out vec2 vP;
    void main(){ vP = local; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); }`;
  const fragment = `precision highp float;
    in vec2 vP; out vec4 color;
    uniform sampler2D map, tiny; uniform float ar, ready, alpha, fog; uniform vec3 fogColor;
    float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
    void main(){
      vec2 b = vec2(ar,1.)*.5;
      float d = box(vP, b, .035), aa = fwidth(d);
      float a = 1. - smoothstep(-aa, aa*.4, d);
      vec2 uv = vec2(vP.x/ar + .5, .5 - vP.y);
      if (!gl_FrontFacing) uv.x = 1. - uv.x;
      vec3 c = mix(texture(tiny, uv).rgb, texture(map, uv).rgb, ready);
      c = mix(c, fogColor, fog);
      if (a < .004) discard;
      color = vec4(c, a * alpha);
    }`;
  let renderer;
  try {
    renderer = new Cards(canvas, { vertex, fragment, uniforms: ["ar", "ready", "alpha", "fog"] });
    haze();
  } catch { root.classList.add("flat"); }
  const still = () => calm.matches || !renderer;
  const camera = new Camera(), CENTRE = new Vector3();
  const place = [];       // every drawn card: 0..N-1 are the ribbon, the rest are deeper in the well

  const make = (i) => {
    const local = new Float32Array((COLS + 1) * 4), index = [];
    const w = ar[i] + 2 * EDGE, h = 0.5 + EDGE;
    const s = [];
    for (let c = 0; c <= COLS; c++) {
      s.push((c / COLS - 0.5) * w);
      local.set([s[c], h, s[c], -h], c * 4);
      if (c < COLS) { const k = c * 2; index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    }
    const u = Object.fromEntries(["ready", "fog"].map((k) => [k, { value: 0 }]));
    const mesh = renderer.card(local, index, { ...u, ar: { value: ar[i] }, alpha: { value: 1 } });
    return { i, s, h, mesh, u: mesh.u };
  };

  // --- pictures: the ones on screen first, then the rest ------------------------
  const picture = async (response, full) => renderer.picture(await createImageBitmap(await response.blob()), full);
  const load = async () => {
    // the blurred copies are already in the page: show those at once
    await Promise.all(ids.map(async (id, i) => {
      const t = await picture(await fetch(`data:image/webp;base64,${byId.get(id).tiny}`), false);
      for (const p of place) if (p.i === i) p.mesh.tiny = t;
    }));
    begin();
    const small = phone.matches ? "s" : "m";
    const get = async (i, type) => {
      const response = await fetch(`tex/${ids[i]}-${small}.${type}`, { priority: i < 8 ? "high" : "low" });
      if (!response.ok) throw new Error(response.status);
      return picture(response, true);
    };
    const queue = ids.map((_, i) => i);
    const worker = async () => {
      while (queue.length) {
        const i = queue.shift();
        try {
          const t = await get(i, "avif").catch(() => get(i, "webp"));   // older browsers
          for (const p of place) if (p.i === i) { p.mesh.map = t; p.loaded = true; }
          if (still()) draw(performance.now());
        } catch { /* the card keeps its blurred copy */ }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  };

  // --- paths: points given as screen position (-1 to 1) and depth --------------
  let half = 1;           // width / height
  const onScreen = (x, y, z) => new Vector3(x * (EYE - z) * TAN * half, y * (EYE - z) * TAN, z);
  const pathFrom = (fn, steps) => {
    const pts = [], len = [0];
    for (let i = 0; i <= steps; i++) {
      pts.push(fn(i / steps));
      if (i) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1]));
    }
    const total = len[steps];
    const get = (d, out) => {
      if (d <= 0) return out.copy(pts[0]).sub(pts[1]).normalize().multiplyScalar(-d).add(pts[0]);
      if (d >= total) return out.copy(pts[steps]).sub(pts[steps - 1]).normalize().multiplyScalar(d - total).add(pts[steps]);
      let a = 0, b = steps;
      while (b - a > 1) { const m = (a + b) >> 1; if (len[m] <= d) a = m; else b = m; }
      return out.lerpVectors(pts[a], pts[b], (d - len[a]) / (len[b] - len[a]));
    };
    return { total, get };
  };
  const spline = (p) => (t) => {
    const x = t * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x)), f = x - i;
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    const k = (n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * f + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * f * f + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * f ** 3);
    return onScreen(k(0), k(1), k(2));
  };

  let path, S, lead, wall;                         // wall: where the path leaves the well
  const shape = () => {
    const small = half < 0.9;
    S = small ? 0.95 : 1.12;                       // card height
    const tube = small ? 1.45 : 2.05, near = small ? 2.2 : 1.9, pitch = S * 1.12;
    // round the wall of the well, from the bottom up to you
    const lap = Math.hypot(Math.PI * 2 * tube, pitch), laps = Math.ceil((COPIES * run * S) / lap) + 2;
    const end = Math.PI * 1.08;
    const coil = (l, out = new Vector3()) => {     // l: laps before the end
      const a = end - l * Math.PI * 2;
      return out.set(Math.cos(a) * tube, Math.sin(a) * tube, EYE - near - l * pitch);
    };
    // in from bottom left, across, round behind you, back over the top
    const snake = spline([
      [-0.86, -1.5, 0.6], [-0.42, -0.42, -1.6], [0.1, -0.1, -2.2], [0.7, 0.02, -1.6], [1.5, 0.02, 1],
      [1.2, -0.02, 3.6], [0.45, -0.04, 4.5], [-0.35, -0.04, 4.5], [-1.15, 0, 3.6], [-1.7, 0.2, 0.5],
      [-1.15, 0.46, -2.6], [-0.2, 0.62, -3.2], [0.8, 0.8, -3.2], [1.9, 1, -3.2],
    ]);
    // a curve that leaves the wall and joins the snake without a corner
    const a0 = coil(0), a1 = coil(0).sub(coil(0.002)).normalize(), b0 = snake(0), b1 = snake(0.002).sub(b0).normalize();
    const reach = a0.distanceTo(b0) * 0.9;
    const join = (t) => {
      const t2 = t * t, t3 = t2 * t;
      return new Vector3().addScaledVector(a0, 2 * t3 - 3 * t2 + 1).addScaledVector(a1, (t3 - 2 * t2 + t) * reach)
        .addScaledVector(b0, 3 * t2 - 2 * t3).addScaledVector(b1, (t3 - t2) * reach);
    };
    const A = laps * 110, B = 90, C = 420;
    path = pathFrom((t) => {
      const i = Math.round(t * (A + B + C));
      return i <= A ? coil(laps * (1 - i / A)) : i <= A + B ? join((i - A) / B) : snake((i - A - B) / C);
    }, A + B + C);
    wall = { from: laps * lap, to: laps * lap + reach };
    lead = wall.from - lap * (small ? 0.35 : 0.8);  // where the first card waits
  };

  // --- where a point `s` along card `c` is: `p` (point) and `u` (up, scaled) -------
  const v1 = new Vector3(), v2 = new Vector3();
  let offset = 0;
  const lay = (c) => {
    const arr = c.mesh.points, mid = offset - (at[c.i] + c.copy * run) * S;
    for (let i = 0; i <= COLS; i++) {
      const d = mid + c.s[i] * S;
      path.get(d, pa); path.get(d - 0.03, v1); path.get(d + 0.03, v2);
      v2.sub(v1).normalize();
      // flat against the wall in the well, upright once it is out
      const w = smooth(span(d, [wall.from, wall.to]));
      ua.set(0, w, w - 1);
      ua.addScaledVector(v2, -ua.dot(v2)).normalize().multiplyScalar(S * c.h);
      const j = i * 6;
      arr[j] = pa.x + ua.x; arr[j + 1] = pa.y + ua.y; arr[j + 2] = pa.z + ua.z;
      arr[j + 3] = pa.x - ua.x; arr[j + 4] = pa.y - ua.y; arr[j + 5] = pa.z - ua.z;
    }
  };
  const pa = new Vector3(), ua = new Vector3();

  // --- each frame -----------------------------------------------------------------
  const pointer = new Vector2(), tilt = new Vector2();
  // `height` is the tallest the screen gets. A phone's own height changes as its
  // address bar hides, and the film would jump with it.
  let at0 = null, x = 0, last = 0, width = 0, height = 0;
  const size = () => {
    width = pin.clientWidth; height = pin.clientHeight;
    half = width / height;
    shape();
    if (!renderer) return;
    renderer.size(width, height, Math.min(devicePixelRatio, 2));
    camera.lens(TAN, half, 0.1, 120);
  };

  const text = () => {
    const out = still() ? 0 : span(x, T.split);
    const band = still() ? 0 : Math.sin(Math.PI * span(x, T.band)) ** 0.6 || 0;
    // in the well the headline is in front; the snake then passes over it
    pin.classList.toggle("over", !still() && x > T.front);
    root.classList.toggle("well", x < 1);
    show(scenes.hero, x < T.split[1] + 0.1 ? 1 : 0);
    const slide = out ** 2.2 * width;
    l1.style.transform = `translateX(${slide}px)`;
    l2.style.transform = `translateX(${-slide}px)`;
    const fast = clamp(out * 4), soft = band * (1 - fast);
    for (const { ink, blurs } of lines) {
      if (!blurs.length) break;
      fade(ink, clamp(1.5 * (1 - Math.max(soft, fast))));
      fade(blurs[0], clamp(soft * 1.5)); fade(blurs[1], clamp(fast * 1.5));
    }
    show(sub, 1 - span(x, [T.split[0], T.split[0] + 0.3]));
    show(hint, 1 - span(x, [0.3, 0.8]));
    if (still()) return;
    show(scenes.words, span(x, T.words));
    const lit = span(x, T.lit) * wordSpans.length;
    wordSpans.forEach((w, i) => { const o = mix(0.3, 1, clamp(lit - i)).toFixed(2); if (w._v !== o) { w._v = o; w.style.opacity = o; } });
  };

  const draw = (now) => {
    if (!renderer) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    at0 ??= now;
    const intro = still() ? 1 : 1 - (1 - clamp((now - at0 - 250) / 2600)) ** 3;
    offset = lead - (1 - intro) * 5 + span(x, T.flow) * (path.total - lead + run * S + S) + (still() ? 0 : Math.sin(now / 2600) * 0.22);
    const drain = span(x, half < 0.9 ? [0.1, 0.88] : T.drain) * (COPIES - 1) * 1.1;

    tilt.lerp(pointer, 1 - Math.exp(-dt * 4));
    const lean = still() ? 0 : 1;
    camera.position.set(tilt.x * 0.35 * lean, -tilt.y * 0.22 * lean, EYE);
    camera.lookAt(CENTRE);

    for (const c of place) {
      const { u, mesh } = c;
      // the deep end of the well empties first, until one of each design is left
      const alone = c.copy ? clamp((COPIES - 1 - drain - (c.copy - 1 + at[c.i] / run)) * 5) : 1;
      mesh.visible = alone > 0;
      if (!mesh.visible) continue;
      lay(c);
      const arr = mesh.points, m = (COLS / 2) * 6, z = (arr[m + 2] + arr[m + 5]) / 2;
      const deep = offset - (at[c.i] + c.copy * run) * S < wall.from ? EYE - z : 0;
      const [clear, gone] = half < 0.9 ? [5, 9.5] : [4.6, 8.6];
      const alpha = alone * intro * (1 - smooth(span(deep, [clear + 1.2, gone])));
      c.fade = Math.min(1, (c.fade ?? 0) + (c.loaded ? dt * 3 : 0));
      u.ready.value = still() && c.loaded ? 1 : c.fade;
      u.alpha.value = alpha; u.fog.value = 0.85 * span(deep, [clear, gone]);
      mesh.visible = alpha > 0.003;
      mesh.order = z;
    }
    renderer.draw(camera);
  };
  // paper, then blue
  const blue = $(".blue");
  const colour = () => {
    const end = film.offsetHeight - height;
    const y = scrollY;
    if (still()) { const on = y > film.offsetHeight * 0.55; blue.style.opacity = +on; return tone(on ? "blue" : "paper"); }
    const day = y >= end - 2 ? 1 : smooth(span(x, T.out));
    blue.style.opacity = day;
    tone(day > 0.5 ? "blue" : "paper");
  };

  let raf = 0, alive = true;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!alive || busy()) return;
    const goal = clamp(scrollY / height, 0, LENGTH);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    x = Math.abs(goal - x) < 0.0005 || Math.abs(goal - x) > 3 ? goal : x + (goal - x) * (1 - Math.exp(-dt * 9));
    text(); draw(now); colour();
  };

  // --- pointing at cards ------------------------------------------------------------
  const pv = new Vector3();
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * 2 - 1, my = 1 - ((e.clientY - r.top) / r.height) * 2;
    let best = null;
    for (const c of place) {
      if (!c.mesh.visible || c.u.alpha.value < 0.4 || (best && c.mesh.order < best.mesh.order)) continue;
      const arr = c.mesh.points, poly = [];
      const add = (j) => { pv.fromArray(arr, j).project(camera); poly.push([pv.x, pv.y, pv.z]); };
      for (let i = 1; i < COLS; i++) add(i * 6);
      for (let i = COLS - 1; i > 0; i--) add(i * 6 + 3);
      if (poly.some((p) => p[2] > 1)) continue;
      let inside = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if (yi > my !== yj > my && mx < ((xj - xi) * (my - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) best = c;
    }
    return best;
  };
  const free = (e) => !e.target.closest("a,button,input,label,form");
  pin.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    pin.style.cursor = free(e) && renderer && hit(e) ? "pointer" : "";
  });
  pin.addEventListener("click", (e) => { const c = free(e) && renderer && hit(e); if (c) open(ids[c.i]); });

  // --- start ----------------------------------------------------------------------
  if (renderer) {
    for (let n = 0; n < COPIES; n++) for (let i = 0; i < N; i++) { const c = make(i); c.copy = n; place.push(c); }
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); root.classList.add("flat"); renderer = null; start(); });
  }
  const start = () => {
    root.classList.toggle("still", still());
    size();
    cancelAnimationFrame(raf);
    if (still()) { x = 0; text(); draw(performance.now()); colour(); }
    else { x = clamp(scrollY / height, 0, LENGTH); raf = requestAnimationFrame(frame); }
  };
  addEventListener("scroll", () => { if (still()) colour(); }, { passive: true });
  calm.addEventListener("change", start);
  addEventListener("resize", () => {
    // the address bar hiding on a phone changes neither of these
    if (pin.clientWidth === width && pin.clientHeight === height) return;
    size();
    if (!still()) smear();
    if (still()) draw(performance.now());
  });
  new IntersectionObserver(([e]) => { alive = e.isIntersecting; if (!still() && !alive) { x = clamp(scrollY / height, 0, LENGTH); colour(); } }).observe(film);
  // the headline's blurred copies and the haze in the well are drawn in the page's colours
  addEventListener("mode", () => {
    if (renderer) haze();
    if (still()) draw(performance.now()); else setTimeout(smear, 450);
  });
  size();
  if (!still()) document.fonts.ready.then(smear);
  const begin = () => { if (!begun) { begun = true; start(); } };
  let begun = false;
  if (renderer) load().finally(begin);
  else begin();
}
