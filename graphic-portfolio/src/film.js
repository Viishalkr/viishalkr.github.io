// The opening film. One ribbon of designs, moved by scroll through five shapes:
// a ribbon through the headline, two piles, a ring, a tunnel, then out into the blue.
//
// Every shape is a function that says where a point `s` along a card sits. Two
// shapes are mixed by turning each card from one pose to the other, so cards
// keep their proportions while they fly.
import { Vector2 } from "three/src/math/Vector2.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { Quaternion } from "three/src/math/Quaternion.js";
import { Matrix4 } from "three/src/math/Matrix4.js";
import { Camera, Cards } from "./gl.js";

const COLS = 14;          // columns per card, so it can bend
const EDGE = 0.14;        // room around a card for its shadow, in card heights
const GAP = 0.055;        // gap between cards, in card heights
const EYE = 10;           // camera distance
const TAN = Math.tan((35 / 2) * (Math.PI / 180));
const COPIES = 3;         // the tunnel is deeper than one ribbon

// Scroll, in screens.
const T = { flow: [0, 2.5], split: [1.95, 2.55], piles: [1.95, 3.3], ring: [4.4, 5.4], tunnel: [6.15, 7.1], dive: [6.5, 9.9], out: [9.3, 9.9] };
const LENGTH = 10;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const span = (x, [a, b]) => clamp((x - a) / (b - a));
const smooth = (x) => x * x * (3 - 2 * x);
const ease = smooth;
const mod = (a, n) => ((a % n) + n) % n;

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

  const haze = () => renderer.fog(root.classList.contains("night") ? [0.16, 0.23, 0.51] : [0.3, 0.43, 0.87]);

  // --- renderer -------------------------------------------------------------
  const vertex = `uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec2 local; out vec2 vP; out vec2 vX;
    void main(){ vP = local; gl_Position = projectionMatrix * viewMatrix * vec4(position,1.); vX = gl_Position.xy / max(gl_Position.w,.001); }`;
  const fragment = `precision highp float;
    in vec2 vP; in vec2 vX; out vec4 color;
    uniform sampler2D map, tiny; uniform float ar, ready, alpha, shadow, fog, dim, tall; uniform vec3 fogColor;
    float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.)) + min(max(q.x,q.y),0.) - r; }
    void main(){
      vec2 b = vec2(ar,1.)*.5;
      float d = box(vP, b, .035), aa = fwidth(d);
      float a = 1. - smoothstep(-aa, aa*.4, d);
      vec2 uv = vec2(vP.x/ar + .5, .5 - vP.y);
      if (!gl_FrontFacing) uv.x = 1. - uv.x;
      vec3 c = mix(texture(tiny, uv).rgb, texture(map, uv).rgb, ready);
      c = mix(c, fogColor, fog);
      c *= mix(1., mix(.08, 1., mix(smoothstep(-.6, .12, vX.x), smoothstep(.8, .3, vX.y), tall)), dim);
      float s = shadow * pow(1. - smoothstep(-.06, ${EDGE.toFixed(2)}, box(vP + vec2(0.,.035), b, .06)), 2.);
      float o = a + s*(1.-a);
      if (o < .004) discard;
      color = vec4(c * a / o, o * alpha);
    }`;
  let renderer;
  try {
    renderer = new Cards(canvas, { vertex, fragment, uniforms: ["ar", "ready", "alpha", "shadow", "fog", "dim", "tall"] });
    haze();
  } catch { root.classList.add("flat"); }
  const still = () => calm.matches || !renderer;
  const camera = new Camera(), CENTRE = new Vector3();
  const place = [];       // every drawn card: 0..N-1 are the ribbon, the rest are tunnel copies

  const make = (i) => {
    const local = new Float32Array((COLS + 1) * 4), index = [];
    const w = ar[i] + 2 * EDGE, h = 0.5 + EDGE;
    const s = [];
    for (let c = 0; c <= COLS; c++) {
      s.push((c / COLS - 0.5) * w);
      local.set([s[c], h, s[c], -h], c * 4);
      if (c < COLS) { const k = c * 2; index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
    }
    const u = Object.fromEntries(["ready", "shadow", "fog", "dim", "tall"].map((k) => [k, { value: 0 }]));
    const mesh = renderer.card(local, index, { ...u, ar: { value: ar[i] }, alpha: { value: 1 } });
    return { i, s, h, mesh, u: mesh.u, pull: 0, box: null };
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
  const pathFrom = (fn, steps = 500) => {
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

  let ribbon, ring, S, big, tube;
  const shape = () => {
    const small = half < 0.9;
    S = small ? 1.05 : 1.12;                       // card height in the ribbon
    // in from bottom left, across, round behind you, back over the top
    ribbon = pathFrom(spline([
      [-1.0, -2.5, -1], [-0.72, -1.2, -1], [-0.42, -0.42, -1.6], [0.1, -0.1, -2.2], [0.7, 0.02, -1.6], [1.5, 0.02, 1],
      [1.2, -0.02, 3.6], [0.45, -0.04, 4.5], [-0.35, -0.04, 4.5], [-1.15, 0, 3.6], [-1.7, 0.2, 0.5],
      [-1.15, 0.46, -2.6], [-0.2, 0.62, -3.2], [0.8, 0.8, -3.2], [1.9, 1, -3.2],
    ]));
    const far = small ? -8 : -11, near = small ? 0.5 : 1.5;
    ring = pathFrom((t) => {
      const x = (t * 2 - 1) * 1.5;
      return onScreen(x, small ? 0.02 : 0.03, mix(far, near, Math.min(1.5, Math.abs(x)) ** 1.35));
    });
    big = small ? 1.05 : 1.55;                   // tunnel card height and radius
    tube = small ? 1.75 : 2.75;
  };

  // --- shapes: fill `p` (point) and `u` (up, scaled) for a point s on card c ------
  const v1 = new Vector3(), v2 = new Vector3(), Y = new Vector3(0, 1, 0);
  const onPath = (path, d, scale, p, u) => {
    path.get(d, p);
    path.get(d - 0.02, v1);
    path.get(d + 0.02, v2);
    v2.sub(v1).normalize();
    u.copy(Y).addScaledVector(v2, -v2.y).normalize().multiplyScalar(scale);
  };
  const flat = (pos, q, scale, s, p, u) => {
    p.set(s * scale, 0, 0).applyQuaternion(q).add(pos);
    u.set(0, scale, 0).applyQuaternion(q);
  };
  const quat = (x, y, z) => new Quaternion().setFromRotationMatrix(new Matrix4().makeRotationY(y).multiply(new Matrix4().makeRotationX(x)).multiply(new Matrix4().makeRotationZ(z)));
  const pileQ = [quat(-0.34, 1.06, 0.16), quat(-0.26, 0.72, 0.12), quat(-0.34, -1.06, -0.16)];
  const FACE = new Quaternion();
  const pos = new Vector3();
  let offset = 0, turn = 0, dive = 0;

  const shapes = {
    ribbon: (c, s, p, u) => onPath(ribbon, offset - at[c.i] * S + s * S, S, p, u),
    piles: (c, s, p, u) => {
      const small = half < 0.9;
      const n = Math.ceil(N / 2), k = c.i < n ? 0 : 1;
      const f = k ? (c.i - n) / (N - n - 1) : c.i / (n - 1);
      if (small) pos.copy(onScreen((k ? 1 : -1) * mix(1.1, 0.3, f), mix(-1.04, -0.8, f), mix(0.6, -1.6, f)));
      else if (k) pos.copy(onScreen(mix(1.22, 0.5, f), mix(1.1, 0.36, f), mix(-6, 0, f)));
      else pos.copy(onScreen(mix(-1.06, -0.24, f), mix(-1.16, -0.44, f), mix(0.6, -1.6, f)));
      flat(pos, pileQ[k && small ? 2 : k], small ? 0.95 : 1.7, s, p, u);
    },
    ring: (c, s, p, u) => {
      const R = half < 0.9 ? 1.2 : 1.5, L = run * R, d = mod(at[c.i] * R + turn - ring.total / 2 + L / 2, L) + ring.total / 2 - L / 2;
      onPath(ring, d + s * R, R, p, u);
    },
    tunnel: (c, s, p, u) => {
      const a = ((at[c.i] + c.copy * run + s) * big) / tube;
      const depth = (a / (Math.PI * 2)) * big * 1.12;
      const th = -a + 0.9 + dive * 0.05;
      p.set(Math.cos(th) * tube, Math.sin(th) * tube, EYE - 2.6 - depth + dive);
      u.set(Math.cos(th) * 0.0, 0, -big);
    },
  };

  // --- mixing two shapes ------------------------------------------------------
  const poseOf = (fn, c, out) => {
    fn(c, 0, out.p, out.u);
    out.k = out.u.length();
    fn(c, -0.05, v1b, v2b); fn(c, 0.05, v3b, v2b);
    const x = v3b.sub(v1b).normalize(), y = v2b.copy(out.u).normalize(), z = v1b.crossVectors(x, y).normalize();
    out.q.setFromRotationMatrix(m4.makeBasis(x, y.crossVectors(z, x), z));
    out.inv.copy(out.q).invert();
  };
  const m4 = new Matrix4(), v1b = new Vector3(), v2b = new Vector3(), v3b = new Vector3();
  const A = { p: new Vector3(), u: new Vector3(), q: new Quaternion(), inv: new Quaternion(), k: 1 };
  const B = { p: new Vector3(), u: new Vector3(), q: new Quaternion(), inv: new Quaternion(), k: 1 };
  const pa = new Vector3(), ua = new Vector3(), pb = new Vector3(), ub = new Vector3(), mid = new Vector3(), q = new Quaternion();
  const lay = (c, from, to, t, lift) => {
    const arr = c.mesh.points;
    const both = t > 0 && t < 1;
    if (both) {
      poseOf(from, c, A); poseOf(to, c, B);
      mid.lerpVectors(A.p, B.p, t);
      mid.z += Math.sin(Math.PI * t) * lift;
      q.slerpQuaternions(A.q, B.q, t);
    }
    const k = mix(A.k, B.k, t);
    for (let i = 0; i <= COLS; i++) {
      if (!both) (t <= 0 ? from : to)(c, c.s[i], pa, ua);
      else {
        from(c, c.s[i], pa, ua); to(c, c.s[i], pb, ub);
        pa.sub(A.p).applyQuaternion(A.inv).divideScalar(A.k);
        pb.sub(B.p).applyQuaternion(B.inv).divideScalar(B.k);
        ua.applyQuaternion(A.inv).divideScalar(A.k);
        ub.applyQuaternion(B.inv).divideScalar(B.k);
        pa.lerp(pb, t).multiplyScalar(k).applyQuaternion(q).add(mid);
        ua.lerp(ub, t).multiplyScalar(k).applyQuaternion(q);
      }
      const j = i * 6;
      arr[j] = pa.x + ua.x * c.h; arr[j + 1] = pa.y + ua.y * c.h; arr[j + 2] = pa.z + ua.z * c.h;
      arr[j + 3] = pa.x - ua.x * c.h; arr[j + 4] = pa.y - ua.y * c.h; arr[j + 5] = pa.z - ua.z * c.h;
    }
  };

  // --- pulling designs out of the piles -----------------------------------------
  const pulls = [...document.querySelectorAll(".pulls button")];
  let picked = null, chosen = false;
  const spot = new Map();
  const choose = (b) => {
    if (picked === b) return;
    picked = b;
    pulls.forEach((x) => x.setAttribute("aria-pressed", x === b));
    if (!b) return;
    const list = b.dataset.ids.split(" ").map((id) => ids.indexOf(id));
    const small = half < 0.9;
    // the free area between the text and the list
    const line = (y) => 1 - (2 * y) / height, title = scenes.piles.querySelector("h2"), names = scenes.piles.querySelector(".pulls");
    const [x0, x1, y0, y1] = small ? [-0.88, 0.88, line(names.offsetTop - 18), Math.min(0.46, line(title.offsetTop + title.offsetHeight + 18))] : [-0.3, 0.6, -0.62, 0.56];
    const z = 3, H = (EYE - z) * TAN, W = H * half;
    const w = (x1 - x0) * W, h = (y1 - y0) * H, gap = 0.12;
    let best = null;
    for (let rows = 1; rows <= Math.min(2, list.length); rows++) {
      const per = Math.ceil(list.length / rows);
      const lines = Array.from({ length: rows }, (_, r) => list.slice(r * per, (r + 1) * per));
      const size = Math.min((h - gap * (rows - 1)) / rows, h * 0.62, ...lines.map((l) => (w - gap * (l.length - 1)) / l.reduce((a, i) => a + ar[i], 0)));
      if (!best || size > best.size) best = { size, lines };
    }
    const { size, lines } = best;
    spot.clear();
    lines.forEach((l, r) => {
      let x = ((x0 + x1) / 2) * W - (l.reduce((a, i) => a + ar[i] * size, 0) + gap * (l.length - 1)) / 2;
      const y = ((y0 + y1) / 2) * H + ((lines.length - 1) / 2 - r) * (size + gap);
      for (const i of l) { spot.set(i, { p: new Vector3(x + (ar[i] * size) / 2, y, z), size }); x += ar[i] * size + gap; }
    });
  };
  pulls.forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    for (const e of ["pointerenter", "focus", "click"]) b.addEventListener(e, () => { chosen = true; choose(b); });
  });

  // --- each frame -----------------------------------------------------------------
  const pointer = new Vector2(), tilt = new Vector2();
  // `height` is the tallest the screen gets. A phone's own height changes as its
  // address bar hides, and the film would jump with it.
  let at0 = null, x = 0, last = 0, width = 0, height = 0, wait = 0;
  const size = () => {
    width = pin.clientWidth; height = pin.clientHeight;
    half = width / height;
    shape();
    if (picked) { const b = picked; picked = null; choose(b); }
    for (const c of place) c.u.tall.value = half < 0.9 ? 1 : 0;
    if (!renderer) return;
    renderer.size(width, height, Math.min(devicePixelRatio, 2));
    camera.lens(TAN, half, 0.1, 120);
  };

  const text = (now) => {
    const out = still() ? 0 : span(x, T.split);
    const band = still() ? 0 : Math.sin(Math.PI * span(x, [0.45, 1.75])) ** 0.6 || 0;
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
    show(sub, 1 - span(x, [2.05, 2.35]));
    show(hint, 1 - span(x, [2.1, 2.4]));
    if (still()) return;
    show(scenes.piles, span(x, [2.95, 3.3]) * (1 - span(x, [4.4, 4.65])));
    scenes.piles.style.setProperty("--mark", span(x, [3.35, 3.9]));
    show(scenes.ring, span(x, [5.1, 5.4]) * (1 - span(x, [6.25, 6.5])));
    show(scenes.tunnel, span(x, [6.85, 7.1]) * (1 - span(x, [9.0, 9.35])));
    const lit = span(x, [7.0, 8.7]) * wordSpans.length;
    wordSpans.forEach((w, i) => { const o = mix(0.42, 1, clamp(lit - i)).toFixed(2); if (w._v !== o) { w._v = o; w.style.opacity = o; } });
    const s = Math.floor(now / 1000);
    if (s !== text.s) { text.s = s; $("#clock").textContent = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata" }) + " IST"; }
  };

  const draw = (now) => {
    if (!renderer) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    at0 ??= now;
    const intro = still() ? 1 : 1 - (1 - clamp((now - at0 - 250) / 2600)) ** 3;
    const len = run * S;
    // the lead card stops where the headline is still readable, then follows the scroll
    const f = span(x, T.flow);
    offset = mix(0, ribbon.total * (still() ? 0.13 : 0.27), intro) + f * (len + ribbon.total * 0.73 - 5.2 * S) + (still() ? 0 : Math.sin(now / 2600) * 0.08);
    turn += dt * 0.35;
    dive = span(x, T.dive) ** 1.7 * (COPIES * run * big / tube / (Math.PI * 2) * big * 1.12 + 5);

    const toPiles = span(x, T.piles), toRing = span(x, T.ring), toTunnel = span(x, T.tunnel);
    const settled = x > 3.2 && x < 4.5;
    if (settled && !chosen && !picked) { wait += dt; if (wait > 0.5) choose(pulls[1]); }
    if (!settled) { wait = 0; if (picked && (x < 2.9 || x > 4.6)) { choose(null); chosen = false; } }

    tilt.lerp(pointer, 1 - Math.exp(-dt * 4));
    const lean = still() ? 0 : 1 - toTunnel * 0.4;
    camera.position.set(tilt.x * 0.35 * lean, -tilt.y * 0.22 * lean, EYE);
    camera.lookAt(CENTRE);

    for (const c of place) {
      const { u, mesh, i } = c;
      const lag = (t, spread) => ease(clamp(t * (1 + spread) - (spread * i) / N));
      let alpha = 1, shadow = 0, fog = 0;
      mesh.visible = !(c.copy && toTunnel <= 0);
      if (!mesh.visible) continue;
      if (toTunnel > 0) {
        const t = c.copy ? 1 : ease(toTunnel);
        lay(c, shapes.ring, shapes.tunnel, t, 1.5);
        if (c.copy) alpha = smooth(clamp(toTunnel * 2 - 1));
      } else if (toRing > 0) lay(c, shapes.piles, shapes.ring, lag(toRing, 0.5), 2.2);
      else lay(c, shapes.ribbon, shapes.piles, lag(toPiles, 1.1), 1.6);

      const arr = c.mesh.points, m = (COLS / 2) * 6;
      const goal = picked && spot.has(i) && !c.copy && toRing < 0.5 ? 1 : 0;
      c.pull = Math.abs(goal - c.pull) < 0.002 ? goal : c.pull + (goal - c.pull) * (1 - Math.exp(-dt * 7));
      if (goal) c.spot = spot.get(i);
      if (c.pull > 0 && c.spot) {
        const e = smooth(c.pull);
        const { p, size } = c.spot;
        for (let k = 0; k <= COLS; k++) for (const [o, sign] of [[0, 1], [3, -1]]) {
          const j = k * 6 + o;
          arr[j] = mix(arr[j], p.x + c.s[k] * size, e);
          arr[j + 1] = mix(arr[j + 1], p.y + sign * c.h * size, e);
          arr[j + 2] = mix(arr[j + 2], p.z, e) + Math.sin(Math.PI * e) * 0.5;
        }
      }
      const z = (arr[m + 2] + arr[m + 5]) / 2;
      if (toTunnel > 0) {
        const away = EYE - z;
        fog = clamp((away - 11) / 15) * toTunnel;
        alpha *= mix(1, clamp((26 - away) / 6), toTunnel) * clamp((away - 0.4 - 3.4 * Math.sin(Math.PI * toTunnel)) / (0.9 + 2.5 * Math.sin(Math.PI * toTunnel)));
      } else shadow = 0.34 * Math.min(lagged(toPiles), 1 - toRing);
      c.fade = Math.min(1, (c.fade ?? 0) + (c.loaded ? dt * 3 : 0));
      u.ready.value = still() && c.loaded ? 1 : c.fade;
      u.alpha.value = alpha; u.shadow.value = shadow; u.fog.value = fog; u.dim.value = smooth(clamp(toTunnel * 1.4 - 0.4));
      mesh.visible = alpha > 0.003;
      mesh.order = c.pull > 0.02 ? 100 + c.pull : z;
    }
    renderer.draw(camera);
  };
  const lagged = (t) => smooth(clamp(t * 1.6 - 0.6));

  // paper, then night, then blue
  const sky = $(".sky"), deep = $(".deep"), glow = $(".deep b"), blue = $(".blue");
  const colour = () => {
    const end = film.offsetHeight - height;
    const y = scrollY;
    if (still()) { const on = y > film.offsetHeight * 0.55; deep.style.opacity = 0; blue.style.opacity = +on; return tone(on ? "blue" : "paper"); }
    const night = span(x, [6.6, 7.0]), day = y >= end - 2 ? 1 : smooth(span(x, T.out));
    deep.style.opacity = night;
    glow.style.transform = `scale(${(mix(14, 95, span(x, [7.6, 9.8]) ** 2.6) / 30).toFixed(4)})`;
    blue.style.opacity = day;
    tone(day > 0.5 ? "blue" : night > 0.5 ? "deep" : "paper");
  };

  let raf = 0, alive = true;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!alive || busy()) return;
    const goal = clamp(scrollY / height, 0, LENGTH);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    x = Math.abs(goal - x) < 0.0005 || Math.abs(goal - x) > 3 ? goal : x + (goal - x) * (1 - Math.exp(-dt * 9));
    text(now); draw(now); colour();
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
    if (still()) { x = 0; text(0); draw(performance.now()); colour(); }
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
  // the headline's blurred copies and the haze in the tunnel are drawn in the page's colours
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
