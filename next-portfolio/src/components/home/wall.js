// The opening wall: an endless brick pattern of cards drawn with WebGL, so the
// colours can split and smear while it moves. Films play inside their cards.
//
// The plane is cut into cells. Every other column sits half a cell lower.
// Cell (0, 0) is left empty: the headline is placed there by Opening.jsx.

const VERT = `#version 300 es
in vec2 p; uniform vec4 box; uniform vec2 screen, vel; uniform float grow; out vec2 uv; out vec2 at;
void main(){
  uv = .5 + (p - .5) * grow;
  vec2 q = box.xy + uv * box.zw;
  at = q / screen * 2. - 1.;
  q.y += vel.y * .16 * at.x * at.x;                 // the sheet bows as it moves
  q.x += vel.x * .16 * at.y * at.y;
  gl_Position = vec4((q / screen * 2. - 1.) * vec2(1., -1.), 0., 1.);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec2 at; out vec4 color;
uniform sampler2D map, soft; uniform vec4 crop, back, box; uniform vec2 vel; uniform float alpha, round;
float inside(vec2 u){
  vec2 s = box.zw, d = abs((u - .5) * s) - s * .5 + round;
  return 1. - smoothstep(-.8, .8, length(max(d, 0.)) - round);
}
vec4 pick(vec2 u){
  vec2 q = crop.xy + clamp(u, 0., 1.) * crop.zw;
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.)   // beside a wide picture: its own colours, out of focus
    return vec4(textureLod(soft, back.xy + clamp(u, 0., 1.) * back.zw, 6.).rgb * .9, 1.) * inside(u);
  return texture(map, q) * inside(u);
}
void main(){
  vec2 v = vel / box.zw * (.25 + 1.1 * dot(at, at));   // stronger towards the edges
  vec4 c = vec4(0.);
  if (dot(vel, vel) < .2) c = pick(uv);
  else for (int i = -3; i <= 3; i++) {
    float t = float(i) / 3.;
    vec4 r = pick(uv + v * (t * .45 + .09)), g = pick(uv + v * t * .45), b = pick(uv + v * (t * .45 - .09));
    c += vec4(r.r, g.g, b.b, (r.a + g.a + b.a) / 3.) / 7.;
  }
  color = c * alpha;
}`;
const LINES = `#version 300 es
precision highp float;
out vec4 color; uniform vec2 cell, off, screen; uniform float ratio; uniform vec4 ink;
void main(){
  vec2 q = vec2(gl_FragCoord.x, screen.y * ratio - gl_FragCoord.y) / ratio - off;
  float col = floor(q.x / cell.x);
  q.y -= mod(col, 2.) * cell.y * .5;
  vec2 d = abs(fract(q / cell + .5) - .5) * cell;
  float a = 1. - smoothstep(0., 1.1, min(d.x, d.y));
  color = ink * a;
}`;
const QUAD = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const mod = (a, n) => ((a % n) + n) % n;

export function startWall({ canvas, cards, url, phone, calm, onMove }) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = (v, f, names) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x);
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return { p, u: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)])) };
  };
  const pic = program(VERT, FRAG, ["box", "screen", "vel", "grow", "map", "crop", "back", "soft", "alpha", "round"]);
  const net = program(QUAD, LINES, ["cell", "off", "screen", "ratio", "ink"]);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const texture = (source, mip) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (source) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !mip);   // only the names have clear parts
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    }
    return t;
  };

  let W = 0, H = 0, ratio = 1, w = 0, h = 0, gap = 0, dead = false;
  const RATIO = 1.25;       // every card is 4:5
  const LABEL = 30;         // room under a card for its name
  const contain = (iw, ih) => {
    const a = iw / ih, b = 1 / RATIO;
    if (Math.abs(a / b - 1) < 0.03) return [0, 0, 1, 1];
    return a > b ? [0, (1 - a / b) / 2, 1, a / b] : [(1 - b / a) / 2, 0, b / a, 1];
  };
  const cover = (iw, ih) => {
    const a = iw / ih, b = 1 / RATIO;
    return a > b ? [(1 - b / a) / 2, 0, b / a, 1] : [0, (1 - a / b) / 2, 1, a / b];
  };

  // --- pictures and names -------------------------------------------------
  const items = cards.map((c) => ({ ...c, map: null, crop: [0, 0, 1, 1], back: [0, 0, 1, 1], label: null, near: Infinity, asked: false, shown: 0, video: null, clip: null }));
  const names = () => {
    const css = getComputedStyle(document.documentElement);
    const fg = css.getPropertyValue("--color-fg"), mute = css.getPropertyValue("--color-mute"), font = getComputedStyle(document.body).fontFamily;
    for (const it of items) {
      const c = document.createElement("canvas"), g = c.getContext("2d");
      c.width = Math.round(w * ratio); c.height = Math.round(LABEL * ratio);
      g.scale(ratio, ratio);
      g.textBaseline = "middle";
      g.font = `400 14px ${font}`;
      g.fillStyle = fg; g.fillText(it.name, 0, LABEL / 2 + 3);
      const used = g.measureText(it.name).width;
      g.fillStyle = mute; g.textAlign = "right";
      if (used + g.measureText(it.what).width + 14 < w) g.fillText(it.what, w, LABEL / 2 + 3);
      if (it.label) gl.deleteTexture(it.label);
      it.label = texture(c, false);
    }
  };
  // Pictures arrive as their card comes near, the closest first.
  // One goes to the graphics card per frame, and those far out of view are let
  // go, so the wall stays light however many cards it has.
  const KEEP = phone ? 20 : 36, ready = [];
  let busy = 0, count = 0;
  const place = () => {
    const next = ready.shift();
    if (next) {
      const { it, b } = next;
      it.map = texture(b, true);
      it.back = cover(b.width, b.height);
      it.crop = it.whole ? contain(b.width, b.height) : it.back;
      b.close();
      count++;
    }
    if (count <= KEEP) return;
    for (const it of items) {
      if (!it.map || it.near < Infinity || it.video) continue;
      gl.deleteTexture(it.map);
      it.map = null; it.asked = false; it.shown = 0;
      if (--count <= KEEP) return;
    }
  };
  const load = () => {
    while (busy < 4 && !dead) {
      let it = null;
      for (const i of items) if (!i.asked && i.near < Infinity && (!it || i.near < it.near)) it = i;
      if (!it) return;
      it.asked = true;
      busy++;
      fetch(url(it.src, phone ? 640 : 828))
        .then((r) => (r.ok ? r.blob() : Promise.reject()))
        .then((b) => createImageBitmap(b))
        .then((b) => {
          if (dead) return b.close();
          ready.push({ it, b });
          wake();
        })
        .catch(() => {})   // the card stays empty
        .finally(() => { busy--; load(); });
    }
  };

  // --- films: only the one or two nearest the middle play. Starting one can
  // stall the picture, so it waits until the wall is nearly still. ---------------
  const most = calm || navigator.connection?.saveData ? 0 : phone ? 1 : 2;
  const films = (seen) => {
    const calmNow = Math.hypot(vel.x, vel.y) < 1.2;
    if (covered) return items.forEach((it) => { if (it.video && !it.video.paused) it.video.pause(); });
    const on = new Set(seen.filter((s) => s.it.previewUrl).sort((a, b) => a.far - b.far).slice(0, most).map((s) => s.it));
    for (const it of items) {
      if (!it.previewUrl) continue;
      if (on.has(it)) {
        if (!calmNow && (!it.video || it.video.paused)) continue;
        if (!it.video) {
          if (busy) continue;   // pictures first
          it.video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto", crossOrigin: "anonymous", src: it.previewUrl });
          it.clip = texture(null, false);
        }
        if (it.video.paused) it.video.play().catch(() => {});
        if (it.video.readyState >= 2 && it.video.currentTime !== it.when) {
          it.when = it.video.currentTime;
          gl.bindTexture(gl.TEXTURE_2D, it.clip);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, it.video);
          it.clipCrop = (it.whole ? contain : cover)(it.video.videoWidth, it.video.videoHeight);
        }
      } else if (it.video && !it.video.paused) it.video.pause();
    }
  };

  // --- moving ----------------------------------------------------------------
  const pos = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, vel = { x: 0, y: 0 };
  let scroll = 0, covered = false, held = null, moved = 0, idle = 0, hover = null, running = false, raf = 0, last = 0, shown = 0;
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    ratio = Math.min(devicePixelRatio, phone ? 2 : 1.75);
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    w = Math.round(W / H < 0.9 ? W * 0.62 : Math.min(W * 0.235, H * 0.52));
    h = Math.round(w * RATIO);
    gap = Math.round(W / H < 0.9 ? W * 0.07 : Math.min(W * 0.042, 72));
    canvas.parentElement.style.setProperty("--card", `${w}px`);
    names();
    wake();
  };
  const each = (fn) => {
    const cw = w + gap, ch = h + gap + LABEL;
    const ox = W / 2 - w / 2 + pos.x, oy = H / 2 - h / 2 + pos.y;
    for (let c = Math.floor((-cw - ox) / cw); c * cw + ox < W + cw; c++) {
      const down = mod(c, 2) * ch * 0.5;
      for (let r = Math.floor((-ch - oy - down) / ch); r * ch + oy + down < H + ch; r++) {
        if (c === 0 && r === 0) continue;
        // far-apart steps, so a design never sits beside itself
        fn(items[mod(r + c * 7 - 1 + (c === 0 && r < 0 ? 1 : 0), items.length)], ox + c * cw, oy + down + r * ch, `${c},${r}`);
      }
    }
  };
  const dark = () => document.documentElement.classList.contains("dark");
  let ink = [0, 0, 0, 0];
  const colours = () => { ink = dark() ? [0.12, 0.12, 0.13, 0.12] : [0, 0, 0, 0.075]; names(); wake(); };

  const draw = () => {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const cw = w + gap, ch = h + gap + LABEL;
    gl.useProgram(net.p);
    gl.uniform2f(net.u.cell, cw, ch);
    gl.uniform2f(net.u.off, W / 2 - w / 2 + pos.x - gap / 2, H / 2 - h / 2 + pos.y - gap / 2);
    gl.uniform2f(net.u.screen, W, H);
    gl.uniform1f(net.u.ratio, ratio);
    gl.uniform4fv(net.u.ink, ink);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const seen = [];
    for (const it of items) it.near = Infinity;
    each((it, x, y, key) => {
      const far = Math.hypot(x + w / 2 - W / 2, y + h / 2 - H / 2);
      it.near = Math.min(it.near, far);
      if (x > W + 60 || x + w < -60 || y > H + 60 || y + h + LABEL < -60) return;
      seen.push({ it, x, y, key, far });
    });
    place();
    load();
    films(seen);
    gl.useProgram(pic.p);
    gl.uniform2f(pic.u.screen, W, H);
    gl.uniform2f(pic.u.vel, vel.x, vel.y);
    gl.uniform1i(pic.u.soft, 1);
    for (const { it, x, y, key } of seen) {
      if (!it.map) continue;
      if (it.shown < 1) { it.shown = calm ? 1 : Math.min(1, it.shown + 0.05); }
      const film = it.clipCrop && it.video && !it.video.paused;
      const lift = hover === key ? 8 : 0;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, it.map);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, film ? it.clip : it.map);
      gl.uniform4fv(pic.u.back, it.back);
      gl.uniform4f(pic.u.box, x - lift / 2, y - (lift * RATIO) / 2, w + lift, h + lift * RATIO);
      gl.uniform4fv(pic.u.crop, film ? it.clipCrop : it.crop);
      gl.uniform1f(pic.u.grow, 1 + Math.min(1.2, Math.hypot(vel.x, vel.y) / 60));
      gl.uniform1f(pic.u.round, 2);
      gl.uniform1f(pic.u.alpha, it.shown);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindTexture(gl.TEXTURE_2D, it.label);
      gl.uniform4f(pic.u.box, x, y + h, w, LABEL);
      gl.uniform4f(pic.u.crop, 0, 0, 1, 1);
      gl.uniform1f(pic.u.round, 0);
      gl.uniform1f(pic.u.grow, 1);
      gl.uniform1f(pic.u.alpha, it.shown * Math.max(0, 1 - Math.hypot(vel.x, vel.y) / 25));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  };

  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    if (!held && !calm) {
      idle += dt;
      if (idle > 2.5) aim.x -= dt * 14 * Math.min(1, (idle - 2.5) / 2);
    }
    const k = 1 - Math.exp(-dt * (held ? 16 : 6));
    const bx = pos.x, by = pos.y;
    pos.x += (aim.x - pos.x) * k;
    pos.y += (aim.y - scroll - pos.y) * k;
    const f = 1 / (dt * 60), s = 1 - Math.exp(-dt * 12);
    const cap = (n) => Math.max(-90, Math.min(90, n));
    if (!calm) {
      vel.x += (cap((pos.x - bx) * f) - vel.x) * s;
      vel.y += (cap((pos.y - by) * f) - vel.y) * s;
    }
    draw();
    onMove(pos);
    const moving = calm && Math.abs(aim.x - pos.x) + Math.abs(aim.y - scroll - pos.y) > 0.5;
    if ((running || moving || ready.length) && !dead) raf = requestAnimationFrame(frame);
  };
  function wake() { if (!raf && !dead && (running || calm || ready.length)) raf = requestAnimationFrame(frame); }

  const hit = (e) => {
    const b = canvas.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top;
    let found = null;
    each((it, x, y, key) => { if (mx > x && mx < x + w && my > y && my < y + h + LABEL) found = { it, key }; });
    return found;
  };

  const start = async () => {
    size();
    colours();
    await document.fonts.ready;
    names();
    wake();
  };
  start();

  return {
    size, colours, hit,
    grab(e) { held = { x: e.clientX, y: e.clientY }; moved = 0; },
    drag(e, sideways) {
      if (!held) { const f = hit(e); hover = f?.key ?? null; return f; }
      const dx = e.clientX - held.x, dy = e.clientY - held.y;
      moved += Math.abs(dx) + Math.abs(dy);
      held = { x: e.clientX, y: e.clientY };
      aim.x += dx * 1.25; if (!sideways) aim.y += dy * 1.25;
      idle = 0;
      wake();
      return null;
    },
    drop() { const was = held && moved < 8; held = null; if (!was) { aim.x += vel.x * 9; aim.y += vel.y * 9; } return was; },
    slide(dx) { aim.x += dx * 1.25; idle = 0; wake(); },
    leave() { hover = null; },
    scroll(y, hidden) { scroll = y; covered = hidden; },
    run(on) {
      if (on === running) return;
      running = on;
      last = performance.now();
      if (on) wake(); else for (const it of items) it.video?.pause();
    },
    end() {
      dead = true; cancelAnimationFrame(raf);
      for (const it of items) if (it.video) { it.video.pause(); it.video.removeAttribute("src"); it.video.load(); }
    },
  };
}
