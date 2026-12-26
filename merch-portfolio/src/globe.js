// A globe of pictures. Each tile is a small curved sheet lying on a sphere, all cut from one image.
// Four rings: 9 tiles either side of the middle, 5 above and 5 below. The open band around the middle is the window onto the headline inside.
const PLACES = [[18.2, 9, 0], [-18.2, 9, 0.5], [52, 5, 0.25], [-52, 5, 0.6]].flatMap(([lat, n, from], ring) => Array.from({ length: n }, (_, i) => {
  const a = (lat * Math.PI) / 180, b = ((i + from) / n) * 2 * Math.PI; return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b), [0.05, -0.04, 0.07, -0.06, 0.03][(i * 2 + ring) % 5]];
}));
const WIDTH = 20.5 * Math.PI / 180, COLS = 7, ROWS = 4, NX = 10, NY = 12, FAR = 2.6;
const VS = `#version 300 es
in vec3 p; in vec3 t; uniform mat3 R; uniform vec4 V; uniform float go; out vec2 uv; out float face; flat out vec2 cell; out float show;
void main(){ float k = t.z, s = clamp(go * 1.9 - k * .9, 0., 1.); s = 1. - pow(1. - s, 3.); show = s;
 vec3 q = R * p * mix(.72, 1., s); float w = ${FAR.toFixed(1)} - q.z;
 face = dot(normalize(q), normalize(vec3(0., 0., ${FAR.toFixed(1)}) - q)); uv = t.xy; float n = floor(k * 28. + .5); cell = vec2(mod(n, 7.), floor(n / 7.));
 gl_Position = vec4((q.xy * V.xy) + vec2(0., V.w) * w, 0., w); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; in float face; flat in vec2 cell; in float show; uniform sampler2D S; uniform vec3 bg; uniform float light; out vec4 o;
void main(){ vec2 q = abs(uv - .5) * vec2(1., 1.25) - vec2(.5, .625) + .06; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - .06;
 float a = clamp(.5 - d / fwidth(d), 0., 1.) * show; if (a < .003) discard;
 vec3 c = texture(S, (cell + .006 + uv * .988) / vec2(${COLS}., ${ROWS}.)).rgb;
 float f = face > 0. ? mix(.1, 1., smoothstep(.02, .62, face)) : mix(.17, .2, light) * smoothstep(0., .5, -face);
 o = vec4(mix(bg, c, f) * a, a); }`;
// The headline: a curved band in the middle of the globe, drawn after the far tiles and before the near ones, which cover it as they pass.
const TV = `#version 300 es
uniform vec4 V; uniform vec4 Q; out vec2 uv; out float fade;
void main(){ vec2 c = vec2(float(gl_VertexID >> 1) / 40., gl_VertexID & 1); uv = vec2(c.x, 1. - c.y); vec2 p = (c - .5) * Q.xy; float r = .46, a = p.x / r + Q.z, cx = cos(Q.w), sx = sin(Q.w);
 vec3 k = vec3(r * sin(a), p.y, r * cos(a)), q = vec3(k.x, k.y * cx - k.z * sx, k.y * sx + k.z * cx) - vec3(0., 0., .3); fade = mix(.38, 1., smoothstep(.45, .97, cos(a))); float w = ${FAR.toFixed(1)} - q.z; gl_Position = vec4(q.xy * V.xy + vec2(0., V.w) * w, 0., w); }`;
const TF = `#version 300 es
precision highp float; in vec2 uv; in float fade; uniform sampler2D S; out vec4 o; void main(){ o = texture(S, uv) * fade; }`;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };

export const globe = (canvas, name, still) => {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return null;
  const pos = [], tex = [], idx = [];
  PLACES.forEach(([x, y, z, roll], n) => {
    const c = unit([x, y, z]), r = unit(cross([0, 1, 0], c)), u = cross(c, r), C = Math.cos(roll), S = Math.sin(roll), at = pos.length / 3;
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const a = (i / NX - 0.5) * WIDTH, b = (0.5 - j / NY) * WIDTH * 1.25, X = a * C - b * S, Y = a * S + b * C, d = Math.hypot(X, Y) || 1e-6, m = Math.sin(d) / d;
      for (let k = 0; k < 3; k++) pos.push(c[k] * Math.cos(d) + (r[k] * X + u[k] * Y) * m);
      tex.push(i / NX, j / NY, n / 28);
      if (i < NX && j < NY) { const v = at + j * (NX + 1) + i; idx.push(v, v + NX + 1, v + 1, v + 1, v + NX + 1, v + NX + 2); }
    }
  });
  let u = {}, ready = false, lost = false, main, sheet, words, wu = {}, plate = null;
  const start = () => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); return o; };
    const make = (a, b) => { const o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, a)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, b)); gl.linkProgram(o); return o; };
    words = make(TV, TF); for (const n of ["V", "Q"]) wu[n] = gl.getUniformLocation(words, n); plate = null;
    const pr = (main = make(VS, FS)); gl.useProgram(pr);
    [["p", pos], ["t", tex]].forEach(([n, d]) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    for (const n of ["R", "V", "go", "bg", "light"]) u[n] = gl.getUniformLocation(pr, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
    const img = new Image();
    img.onload = async () => {
      // The sheet goes to the graphics card in strips, one per frame, so the page never waits for it.
      const w = img.naturalWidth, h = img.naturalHeight, map = gl.createTexture(), n = 8, tall = Math.ceil(h / n);
      const next = () => new Promise((r) => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
      gl.bindTexture(gl.TEXTURE_2D, map); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGB8, w, h);
      for (let y = 0; y < h; y += tall) {
        const part = await createImageBitmap(img, 0, y, w, Math.min(tall, h - y)); await next(); if (lost) return;
        gl.bindTexture(gl.TEXTURE_2D, map); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGB, gl.UNSIGNED_BYTE, part); part.close();
      }
      await next(); if (lost) return;
      gl.bindTexture(gl.TEXTURE_2D, map); gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, v] of [["MIN_FILTER", "LINEAR_MIPMAP_LINEAR"], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${k}`], gl[v]);
      const x = gl.getExtension("EXT_texture_filter_anisotropic"); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      sheet = map; ready = true;
    };
    img.onerror = () => { if (img.src.endsWith(".avif")) img.src = `${name}.webp`; };
    img.src = `${name}.avif`;
  };
  start();
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); lost = true; ready = false; });
  canvas.addEventListener("webglcontextrestored", () => { lost = false; start(); });

  let W = 1, H = 1, rad = 1, mid = 0, bg = [0, 0, 0], light = 0, text = [0, 0], res = 1, go = still ? 1 : 0;
  let time = 0, spin = 0.07, tilt = 0, vs = 0, vt = 0, held = false, lx = 0, ly = 0, sx = 0, sy = 0, R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // Set the headline as a picture, from the real heading on the page.
  const letter = () => {
    const h = canvas.parentElement.querySelector("h1"), st = getComputedStyle(h), k = 2, px = parseFloat(st.fontSize), lines = [...h.querySelectorAll("span")], lh = parseFloat(st.lineHeight), w = text[0] * 2 + px, hh = lh * lines.length + px * 0.5;
    const c = document.createElement("canvas"); c.width = Math.ceil(w * k); c.height = Math.ceil(hh * k); const x = c.getContext("2d");
    x.scale(k, k); x.font = `${st.fontWeight} ${px}px ${st.fontFamily}`; x.letterSpacing = st.letterSpacing; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = light ? "#121211" : "#f2f1ec";
    lines.forEach((s, i) => x.fillText(s.textContent, w / 2, px * 0.25 + lh * (i + 0.5)));
    plate ??= { t: gl.createTexture() }; plate.w = w; plate.h = hh; gl.bindTexture(gl.TEXTURE_2D, plate.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [n, v] of [["MIN_FILTER", "LINEAR_MIPMAP_LINEAR"], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${n}`], gl[v]);
    canvas.parentElement.classList.add("set"); stale = false;
  };
  let stale = true;
  return {
    size(w, h, tall, tw, th) {
      W = w; H = tall; mid = canvas.parentElement.querySelector("h1").offsetTop; rad = H - 12 - mid; text = [tw / 2, th / 2];
      res = Math.min(Math.min(devicePixelRatio, 1.5), Math.sqrt(4.5e6 / (W * H)));
      const cw = Math.round(W * res), ch = Math.round(H * res);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      stale = true; if (ready) this.draw(0);
    },
    colour(hex) { bg = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); light = bg[0] > 0.5 ? 1 : 0; stale = true; },
    wide() { return text[0] * 2; },
    look(x, y) { lx = x; ly = y; },
    grab(on) { held = on; if (on) vs = vt = 0; },
    push(dx, dy, ms) { const k = 0.75 / rad; spin += dx * k; tilt += dy * k; vs = vs * 0.5 + (dx * k * 500) / ms; vt = vt * 0.5 + (dy * k * 500) / ms; },
    draw(dt) {
      if (!ready || lost) return;
      if (!still) { go = Math.min(1, go + dt / 1.7); if (!held) { const f = 0.12 ** dt; vs *= f; vt *= f; spin += (vs + 0.085) * dt; tilt += vt * dt; tilt *= 0.72 ** dt; } sx += (lx - sx) * Math.min(1, dt * 3.2); sy += (ly - sy) * Math.min(1, dt * 3.2); }
      time += dt;
      const a = spin + sx * 0.55, b = tilt + sy * 0.4 + (still ? 0 : Math.sin(time * 0.26 + 2.3) * 0.11), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      R = [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]; // columns
      const F = Math.sqrt(FAR * FAR - 1);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (stale || !plate) letter();
      const V = [(2 * rad * F) / W, (2 * rad * F) / H, 0, 1 - (2 * mid) / H];
      gl.useProgram(main); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.uniformMatrix3fv(u.R, false, R); gl.uniform4fv(u.V, V); gl.uniform1f(u.go, go); gl.uniform3fv(u.bg, bg); gl.uniform1f(u.light, light);
      gl.cullFace(gl.FRONT); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      const unitPx = (rad * F) / FAR; gl.disable(gl.CULL_FACE); gl.useProgram(words); gl.bindTexture(gl.TEXTURE_2D, plate.t); gl.uniform4fv(wu.V, V); gl.uniform4f(wu.Q, plate.w / unitPx, plate.h / unitPx, sx * 0.35 + Math.sin(time * 0.45) * 0.2, sy * 0.25); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 82);
      gl.enable(gl.CULL_FACE); gl.useProgram(main); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.cullFace(gl.BACK); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    },
    // Which tile is under a point of the page?
    hit(x, y) {
      const F = Math.sqrt(FAR * FAR - 1), d = unit([(x - W / 2) / rad / F, (mid - y) / rad / F, -1]), b = d[2] * FAR, k = b * b - FAR * FAR + 1;
      if (k < 0) return -1; const s = -b - Math.sqrt(k), h = [d[0] * s, d[1] * s, FAR + d[2] * s];
      const q = [0, 1, 2].map((i) => R[i * 3] * h[0] + R[i * 3 + 1] * h[1] + R[i * 3 + 2] * h[2]);
      return PLACES.findIndex(([X, Y, Z, roll]) => {
        const c = unit([X, Y, Z]), dot = c[0] * q[0] + c[1] * q[1] + c[2] * q[2]; if (dot < 0.9) return false;
        const r = unit(cross([0, 1, 0], c)), up = cross(c, r), g = Math.acos(Math.min(1, dot)), m = g / (Math.sin(g) || 1), px = (r[0] * q[0] + r[1] * q[1] + r[2] * q[2]) * m, py = (up[0] * q[0] + up[1] * q[1] + up[2] * q[2]) * m, C = Math.cos(roll), S = Math.sin(roll);
        return Math.abs(px * C + py * S) < WIDTH / 2 && Math.abs(py * C - px * S) < WIDTH * 0.625;
      });
    },
  };
};
