// A WebGL helix of project cards. Plain three.js, driven by wheel, drag and
// touch. The card nearest the camera is the "active" one; it plays its
// preview clip when the project has one.
import * as THREE from "three";
import { posterUrl } from "../../lib/media";

const VERT = /* glsl */ `
  uniform float uVel;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Cards flex a little with scroll speed.
    p.z += uVel * sin(uv.x * 3.14159) * 0.9;
    p.y += uVel * (uv.x - 0.5) * 0.6;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform vec2 uPlane;
  uniform vec2 uImage;
  uniform float uDim;
  uniform float uAlpha;
  uniform float uHover;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 uv = vUv;
    if (!gl_FrontFacing) uv.x = 1.0 - uv.x;

    // object-fit: cover
    float pa = uPlane.x / uPlane.y;
    float ia = uImage.x / uImage.y;
    vec2 s = pa > ia ? vec2(1.0, ia / pa) : vec2(pa / ia, 1.0);
    vec2 tuv = (uv - 0.5) * s + 0.5;
    tuv = (tuv - 0.5) * (1.0 - uHover * 0.06) + 0.5;

    // Far cards sample a blurrier mip: cheap depth of field.
    vec3 col = uHasMap > 0.5 ? texture2D(uMap, tuv, uDim * 1.6).rgb : vec3(0.06);
    col *= mix(1.0, 0.16, uDim);
    col += uHover * 0.04;

    vec2 p = (vUv - 0.5) * uPlane;
    float d = roundedBox(p, uPlane * 0.5, 0.07);
    float a = 1.0 - smoothstep(-0.006, 0.006, d);

    gl_FragColor = vec4(col, a * uAlpha);
    #include <colorspace_fragment>
  }
`;

const CARD_H = 1.28;
const GAP = 0.36; // space between the edges of neighbouring cards, along the helix
const PITCH = 1.0; // how far the helix drops per radian it turns

function bentPlane(w, h, radius) {
  const g = new THREE.PlaneGeometry(w, h, 40, 1);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const t = x / radius;
    pos.setX(i, Math.sin(t) * radius);
    pos.setZ(i, Math.cos(t) * radius - radius);
  }
  pos.needsUpdate = true;
  return g;
}

const aspectOf = (p) => {
  const a = p.width && p.height ? p.width / p.height : 1.5;
  return Math.min(1.78, Math.max(0.72, a));
};

export function createSpiral(canvas, projects, { onActive, onHover, onOpen, reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const helix = new THREE.Group();
  scene.add(helix);

  let radius = 3.2;
  let cardScale = 1;
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  // Repeat the list so the helix is always full.
  const items = [];
  while (items.length < 22) items.push(...projects);
  const N = items.length;

  const cards = items.map((project, i) => {
    const aspect = aspectOf(project);
    const w = CARD_H * aspect;
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        uMap: { value: null },
        uHasMap: { value: 0 },
        uPlane: { value: new THREE.Vector2(w, CARD_H) },
        uImage: { value: new THREE.Vector2(project.width || 3, project.height || 2) },
        uDim: { value: 0 },
        uAlpha: { value: 0 },
        uHover: { value: 0 },
        uVel: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(bentPlane(w, CARD_H, radius), material);
    mesh.userData = { index: i, project, w };
    helix.add(mesh);

    const card = { mesh, material, project, w, image: null, hover: 0 };
    loader.load(posterUrl(project.src, 640), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      card.image = tex;
      if (!card.video) {
        material.uniforms.uMap.value = tex;
        material.uniforms.uImage.value.set(tex.image.width, tex.image.height);
        material.uniforms.uHasMap.value = 1;
      }
    });
    return card;
  });

  // Card centres along the helix, spaced by each card's real width so the
  // gap between neighbours is the same for posters and wide videos.
  const centres = [0];
  for (let i = 0; i < N; i++) centres.push(centres[i] + cards[i].w / 2 + GAP + cards[(i + 1) % N].w / 2);
  const LOOP = centres[N];
  const SLOT = LOOP / N; // average spacing, to turn a distance back into "cards away"
  const along = (x) => {
    const n = Math.floor(x);
    const k = ((n % N) + N) % N;
    return Math.floor(n / N) * LOOP + centres[k] + (x - n) * (centres[k + 1] - centres[k]);
  };

  // Scroll state, in card units.
  const state = {
    current: reducedMotion ? 0 : -9,
    target: 0,
    vel: 0,
    lastInput: 0,
    pointer: new THREE.Vector2(9, 9),
    look: new THREE.Vector2(0, 0),
    hovered: -1,
    active: -1,
    visible: true,
  };

  // --- input ---------------------------------------------------------------
  const onWheel = (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    state.target += Math.max(-120, Math.min(120, d)) * 0.006;
    state.lastInput = performance.now();
  };
  let drag = null;
  const onDown = (e) => {
    drag = { y: e.clientY, x: e.clientX, start: state.target, moved: 0 };
  };
  const onMove = (e) => {
    const r = canvas.getBoundingClientRect();
    state.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (drag) {
      const dy = e.clientY - drag.y;
      drag.moved = Math.max(drag.moved, Math.abs(dy), Math.abs(e.clientX - drag.x));
      state.target = drag.start - dy * (e.pointerType === "touch" ? 0.012 : 0.008);
      state.lastInput = performance.now();
    }
  };
  const onUp = () => {
    if (drag && drag.moved < 6 && state.hovered >= 0) onOpen(cards[state.hovered].project);
    drag = null;
  };
  const onLeave = () => {
    state.pointer.set(9, 9);
    drag = null;
  };
  const onKey = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") state.target = Math.round(state.target) + 1;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") state.target = Math.round(state.target) - 1;
    if (e.key === "Enter" && state.active >= 0) onOpen(cards[state.active].project);
    state.lastInput = performance.now();
  };
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("keydown", onKey);

  // --- layout --------------------------------------------------------------
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const narrow = w < 700;
    const next = narrow ? 2.3 : 3.2;
    cardScale = narrow ? 0.72 : 1;
    camera.position.set(0, 0, narrow ? 10.5 : 10);
    camera.fov = narrow ? 40 : 34;
    camera.updateProjectionMatrix();
    if (next !== radius) {
      radius = next;
      cards.forEach((c) => {
        c.mesh.geometry.dispose();
        c.mesh.geometry = bentPlane(c.w, CARD_H, radius);
      });
    }
    cards.forEach((c) => c.mesh.scale.setScalar(cardScale));
  };
  resize();
  window.addEventListener("resize", resize);

  // --- the active card plays its preview -----------------------------------
  let playing = null;
  const setVideo = (card) => {
    if (playing && playing !== card) {
      playing.video.pause();
      playing.videoTexture.dispose();
      playing.video.removeAttribute("src");
      playing.video.load();
      playing.video = null;
      if (playing.image) {
        playing.material.uniforms.uMap.value = playing.image;
        playing.material.uniforms.uImage.value.set(playing.image.image.width, playing.image.image.height);
      }
      playing = null;
    }
    if (!card || card === playing || !card.project.previewUrl || reducedMotion) return;
    const v = document.createElement("video");
    v.crossOrigin = "anonymous";
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.src = card.project.previewUrl;
    card.video = v;
    card.videoTexture = new THREE.VideoTexture(v);
    card.videoTexture.colorSpace = THREE.SRGBColorSpace;
    playing = card;
    v.addEventListener(
      "loadeddata",
      () => {
        if (card.video !== v) return;
        card.material.uniforms.uMap.value = card.videoTexture;
        card.material.uniforms.uImage.value.set(v.videoWidth, v.videoHeight);
        card.material.uniforms.uHasMap.value = 1;
      },
      { once: true }
    );
    v.play().catch(() => {});
  };

  // --- loop ----------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  let raf = 0;
  let videoTimer = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!state.visible) return;
    const now = performance.now();
    const idle = now - state.lastInput > 900;
    if (idle && !reducedMotion) state.target += 0.0035;
    if (idle) state.target += (Math.round(state.target) - state.target) * 0.03;

    const prev = state.current;
    state.current += (state.target - state.current) * 0.075;
    state.vel += (state.current - prev - state.vel) * 0.2;
    const flex = Math.max(-0.12, Math.min(0.12, state.vel * 0.9));

    state.look.lerp(state.pointer.x > 5 ? new THREE.Vector2(0, 0) : state.pointer, 0.04);
    helix.rotation.x = state.look.y * 0.06;
    helix.rotation.z = -0.12 + state.look.x * 0.03;
    camera.position.x = state.look.x * 0.35;
    camera.lookAt(0, 0, 0);

    let best = -1;
    let bestDist = 1e9;
    // Distance of every card from the scroll point, along the helix.
    const here = along(state.current);
    const dist = cards.map((_, i) => {
      const d = centres[i] - here;
      return ((((d + LOOP / 2) % LOOP) + LOOP) % LOOP) - LOOP / 2;
    });
    // Cards turned away from the camera look squeezed, and so do the gaps
    // between them. Widen each gap by how far it has turned, so it reads the
    // same on screen at the front and at the sides. The extra is zero at the
    // front, so nothing jumps as you scroll.
    const toAngle = cardScale / radius;
    const extra = (mid) => GAP * toAngle * (1 / Math.max(Math.cos(mid), 0.3) - 1);
    const order = dist.map((d, i) => i).sort((x, y) => dist[x] - dist[y]);
    // A gap's extra goes to whichever side of the scroll point the gap is on
    // (split if the scroll point is inside it), so cards never jump.
    const gap = (l, r) => {
      const g0 = dist[l] + cards[l].w / 2;
      const g1 = dist[r] - cards[r].w / 2;
      const right = g1 <= g0 ? (g0 >= 0 ? 1 : 0) : Math.min(1, Math.max(0, (g1 - Math.max(g0, 0)) / (g1 - g0)));
      return { mid: ((g0 + g1) / 2) * toAngle, right };
    };
    const angle = new Array(N);
    const first = Math.max(0, order.findIndex((i) => dist[i] >= 0));
    let push = 0;
    for (let k = first; k < N; k++) {
      const i = order[k];
      if (k > 0) {
        const g = gap(order[k - 1], i);
        push += extra(g.mid + push) * g.right;
      }
      angle[i] = dist[i] * toAngle + push;
    }
    push = 0;
    for (let k = first - 1; k >= 0; k--) {
      const i = order[k];
      const g = gap(i, order[k + 1]);
      push -= extra(g.mid + push) * (1 - g.right);
      angle[i] = dist[i] * toAngle + push;
    }

    cards.forEach((c, i) => {
      const d = dist[i];
      const t = d / SLOT;
      const a = angle[i];
      c.mesh.position.set(Math.sin(a) * radius, -a * PITCH * cardScale, Math.cos(a) * radius - radius * 0.35);
      c.mesh.rotation.y = a;
      const front = Math.cos(a); // 1 = facing camera
      const edge = 1 - Math.min(1, Math.max(0, (Math.abs(t) - N / 2 + 3) / 3));
      const u = c.material.uniforms;
      u.uDim.value = Math.min(1, Math.max(0, (1 - front) * 0.55 + Math.abs(t) * 0.035));
      // Fade cards out as they turn edge-on, so the sides never pile up.
      const back = 0.16 + 0.84 * Math.min(1, Math.max(0, (front - 0.15) / 0.45));
      u.uAlpha.value += (edge * back - u.uAlpha.value) * 0.08;
      u.uVel.value = flex;
      c.hover += ((state.hovered === i ? 1 : 0) - c.hover) * 0.12;
      u.uHover.value = c.hover;
      c.mesh.renderOrder = Math.round(front * 100);
      if (Math.abs(t) < bestDist) {
        bestDist = Math.abs(t);
        best = i;
      }
    });

    // hover
    let hit = -1;
    if (state.pointer.x < 5 && !drag?.moved) {
      raycaster.setFromCamera(state.pointer, camera);
      const hits = raycaster.intersectObjects(helix.children, false);
      const h = hits.find((x) => Math.cos(x.object.rotation.y) > 0.2);
      if (h) hit = h.object.userData.index;
    }
    if (hit !== state.hovered) {
      state.hovered = hit;
      canvas.style.cursor = hit >= 0 ? "pointer" : "";
      onHover(hit >= 0 ? cards[hit].project : null);
    }
    if (best !== state.active) {
      state.active = best;
      onActive(cards[best].project);
      clearTimeout(videoTimer);
      videoTimer = setTimeout(() => setVideo(cards[state.active]), 350);
    }

    renderer.render(scene, camera);
  };
  tick();

  return {
    setVisible(v) {
      state.visible = v;
    },
    goTo(slug, instant = false) {
      const i = cards.findIndex((c) => c.project.slug === slug);
      if (i < 0) return;
      let d = i - state.target;
      d = ((((d + N / 2) % N) + N) % N) - N / 2;
      state.target += d;
      if (instant) state.current = state.target - 3;
      state.lastInput = performance.now();
    },
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(videoTimer);
      setVideo(null);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", resize);
      cards.forEach((c) => {
        c.mesh.geometry.dispose();
        c.material.dispose();
        c.image?.dispose();
      });
      renderer.dispose();
    },
  };
}
