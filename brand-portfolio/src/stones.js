// The five logos cut from dark stone, floating round the last headline.
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, Group, ExtrudeGeometry, MeshStandardMaterial, DirectionalLight, AmbientLight, CanvasTexture, RepeatWrapping, Box3, Vector3 } from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

const grain = () => {
  const S = 512, c = Object.assign(document.createElement("canvas"), { width: S, height: S }), x = c.getContext("2d");
  x.fillStyle = "#808080"; x.fillRect(0, 0, S, S);
  for (const [size, a] of [[5, 0.5], [11, 0.34], [30, 0.2], [90, 0.12], [256, 0.1]]) {
    const n = Object.assign(document.createElement("canvas"), { width: size, height: size }), y = n.getContext("2d"), d = y.createImageData(size, size);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; }
    y.putImageData(d, 0, 0); x.globalAlpha = a; x.drawImage(n, 0, 0, S, S);
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(0.006, 0.006); return t;
};
// the two leaves exactly as drawn in the logo, each turned round the point where they meet
const SHORT = "M0 0C-19.43 -12.48 -19.43 -32.24 0 -52C19.43 -32.24 19.43 -12.48 0 0Z", LONG = "M0 0C-24.79 -18.72 -24.79 -48.36 0 -78C24.79 -48.36 24.79 -18.72 0 0Z";
const ring = "M-100 0a100 100 0 1 0 200 0a100 100 0 1 0 -200 0ZM-84 0a84 84 0 1 1 168 0a84 84 0 1 1 -168 0Z";

export const start = async (canvas, logos, { still, light }) => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene(), camera = new PerspectiveCamera(28, 1, 1, 100); camera.position.z = 20;
  const map = grain(), stone = new MeshStandardMaterial({ color: 0x6d6a64, roughness: 0.94, bumpMap: map, bumpScale: 5, map });
  const sun = new DirectionalLight(0xfff4e6, 4.6), back = new DirectionalLight(0x9fb0d8, 0.9), fill = new AmbientLight(0xffffff, 0.22);
  sun.position.set(-5, 7, 6); back.position.set(6, -3, 2); scene.add(sun, back, fill);
  const loader = new SVGLoader();
  const pip = "M76 130a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z";
  const make = (paths, turned = []) => {
    const g = new Group();
    for (const [d, turn] of [...paths.map((d) => [d, null]), ...turned]) for (const p of loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd"${turn === null ? "" : ` transform="translate(0 16) rotate(${turn})"`} d="${d}"/></svg>`).paths)
      g.add(new Mesh(new ExtrudeGeometry(p.toShapes(), { depth: 34, bevelEnabled: true, bevelThickness: 7, bevelSize: 5, bevelOffset: -4, bevelSegments: 4, curveSegments: 28 }), stone));
    const box = new Box3().setFromObject(g), mid = box.getCenter(new Vector3()), size = box.getSize(new Vector3());
    g.children.forEach((m) => m.position.sub(mid)); g.scale.set(1, -1, 1).multiplyScalar(1 / Math.max(size.x, size.y));
    const outer = new Group(); outer.add(g); scene.add(outer); return outer;
  };
  // x, y as shares of the view, then size and resting angles
  const wide = [[-0.33, 0.2, 2.3, 0.35, -0.5], [0.33, 0.24, 2.0, 0.3, 0.55], [-0.37, -0.22, 2.7, -0.25, 0.5], [0.36, -0.2, 2.7, -0.3, -0.45], [0, -0.37, 1.7, -0.5, 0.35]];
  const tall = [[-0.28, 0.33, 1.7, 0.35, -0.5], [0.28, 0.36, 1.5, 0.3, 0.55], [-0.27, -0.36, 1.7, -0.25, 0.5], [0.29, -0.34, 1.6, -0.3, -0.45], [0, -0.46, 1.2, -0.5, 0.35]];
  // Cutting a logo takes a moment, so each gets its own turn and scrolling carries on in between.
  const rest = () => new Promise((r) => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 250 }) : setTimeout(r, 40)));
  const all = [];
  for (const cut of [() => make([ring], [[SHORT, 310.5], [LONG, 46.5]]), () => make(logos.ahem), () => make(logos["still-good"]), () => make([...logos["mag-6"], pip]), () => make(logos.samesy)]) { await rest(); all.push(cut()); }
  await rest(); renderer.initTexture(map); await renderer.compileAsync(scene, camera);
  let H = 1, W = 1, spots = wide, px = 0, py = 0;
  return {
    size() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); H = 2 * 20 * Math.tan((14 * Math.PI) / 180); W = H * camera.aspect; spots = w < h ? tall : wide; },
    draw(now, p, m) {
      const t = still ? 0 : now, day = light(); stone.color.set(day ? 0xc9c5bc : 0x6d6a64); fill.intensity = day ? 1.1 : 0.22;
      px += (m.x - px) * 0.05; py += (m.y - py) * 0.05;
      all.forEach((g, i) => {
        const [x, y, s, rx, ry] = spots[i];
        g.position.set(x * W + px * (0.5 + i * 0.16), y * H - py * (0.4 + i * 0.12) + Math.sin(t * 0.5 + i * 1.7) * 0.14 + (0.5 - p) * (i % 2 ? 2.6 : 1.4), 0);
        g.scale.setScalar(s); g.rotation.set(rx + Math.sin(t * 0.3 + i) * 0.16, ry + Math.sin(t * 0.24 + i * 2) * 0.34 + (p - 0.5) * 1.1, Math.sin(t * 0.2 + i * 1.3) * 0.12);
      });
      renderer.render(scene, camera);
    },
  };
};
