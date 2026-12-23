const links = [...document.querySelectorAll(".piece")];
const data = JSON.parse(document.getElementById("data").textContent);
const byId = new Map(data.map((d) => [d.id, d]));
const linkOf = new Map(links.map((a) => [a.hash.slice(1), a]));
const viewer = document.getElementById("viewer");
const $ = (id) => document.getElementById(id);
const phone = matchMedia("(max-width: 760px)");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const src = (d, w) => `img/${d.id}-${w}.webp`;

// --- rows: every row full, heights as close as possible to the target --------
const layout = () => {
  for (const wall of document.querySelectorAll(".wall")) {
    const items = [...wall.children];
    const list = items.map((a) => byId.get(a.hash.slice(1)));
    const width = wall.clientWidth;
    const gap = parseFloat(getComputedStyle(wall).columnGap);
    const target = phone.matches ? width * 0.62 : Math.max(300, width * 0.36);
    const most = phone.matches ? 2 : 5;
    const best = [{ cost: 0 }];
    for (let end = 1; end <= list.length; end++) {
      let sum = 0;
      best[end] = { cost: Infinity };
      for (let start = end - 1; start >= 0 && end - start <= most; start--) {
        sum += list[start].w / list[start].h;
        const h = (width - gap * (end - start - 1)) / sum;
        const cost = best[start].cost + Math.log(h / target) ** 2;
        if (cost < best[end].cost) best[end] = { cost, start, sum };
      }
    }
    for (let end = list.length; end > 0; end = best[end].start) {
      const { start, sum } = best[end];
      for (let i = start; i < end; i++) {
        items[i].style.setProperty("--n", end - start - 1);
        items[i].style.setProperty("--share", list[i].w / list[i].h / sum);
      }
    }
    wall.classList.add("set");
  }
};

// --- opening row: drifts, drags, and changes with the words in the headline --
const lead = $("lead");
const say = $("say");
const sets = JSON.parse($("sets").textContent);
let grab = null, dragged = false, drift = calm.matches ? 0 : 1, resting = false, at = 0;

const fillLead = (name) => {
  lead.replaceChildren(...sets[name].map((id, i) => {
    const d = byId.get(id);
    const a = document.createElement("a");
    a.href = `#${id}`;
    a.style.setProperty("--ar", d.w / d.h);
    a.style.setProperty("--i", Math.min(i, 6));
    const img = new Image(d.w, d.h);
    img.loading = i < 5 ? "eager" : "lazy";
    img.src = src(d, d.sizes[1] ?? d.sizes[0]);
    img.alt = `${d.title}, ${d.client}`;
    a.append(img);
    return a;
  }));
  lead.scrollLeft = at = 0;
  if (drift) drift = 1;
};
const words = [...say.querySelectorAll("button")];
let picked = "lead";
const pick = (name) => {
  if (name === picked) return;
  picked = name;
  words.forEach((b) => b.setAttribute("aria-pressed", b.dataset.set === name));
  say.classList.toggle("on", name !== "lead");
  fillLead(name);
};
let wait;
words.forEach((b) => {
  b.setAttribute("aria-pressed", "false");
  b.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") wait = setTimeout(() => pick(b.dataset.set), 110);
  });
  b.addEventListener("pointerleave", () => clearTimeout(wait));
  // With a mouse the row has already changed on hover, so a click keeps it.
  b.addEventListener("click", (e) => {
    clearTimeout(wait);
    pick(e.pointerType !== "mouse" && picked === b.dataset.set ? "lead" : b.dataset.set);
  });
});

lead.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") resting = true; });
lead.addEventListener("pointerleave", () => { resting = false; });
lead.addEventListener("focusin", () => { drift = 0; });
lead.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) drift = 0; }, { passive: true });
lead.addEventListener("pointerdown", (e) => {
  dragged = false;
  drift = 0;
  if (e.pointerType === "mouse" && !e.button) grab = { x: e.clientX, left: lead.scrollLeft };
});
addEventListener("pointermove", (e) => {
  if (!grab) return;
  if (Math.abs(e.clientX - grab.x) > 5) dragged = true;
  if (dragged) lead.scrollLeft = grab.left - (e.clientX - grab.x);
});
addEventListener("pointerup", () => { grab = null; });
lead.addEventListener("dragstart", (e) => e.preventDefault());
lead.addEventListener("click", (e) => {
  if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; }
});

// --- section openers: each behaves like the thing it shows -----------------
// posters flip past and colour the room, tees get printed, brands fill the
// letters of the word, merch runs on two belts. Scrolling drives all of them.
const tones = JSON.parse($("tones").textContent);
const root = document.documentElement;
const openers = [...document.querySelectorAll(".opener")].map((el) => ({
  el,
  kind: el.dataset.kind,
  stage: el.firstElementChild,
  word: el.querySelector("h2"),
  flips: [...el.querySelectorAll(".flips a")],
  thumbs: [...el.querySelectorAll(".index a")],
  belts: [...el.querySelectorAll(".belt")],
  pull: el.querySelector(".pull"),
  now: el.querySelectorAll(".now span"),
  p: 0, shown: -1, held: -1,
}));
const fitWords = () => openers.forEach((o) => {
  const span = o.word.firstElementChild;
  o.word.style.fontSize = "100px";
  const fit = (o.word.clientWidth / span.getBoundingClientRect().width) * 100;
  o.word.style.fontSize = `${Math.min(fit, innerHeight * (o.kind === "merch" ? 0.44 : 0.8))}px`;
});

// Never turn to a picture that has not arrived: keep the last one up instead.
const loaded = (a) => a.firstElementChild.complete;
const show = (o, i) => {
  if (o.shown >= 0 && !loaded(o.flips[i]) && o.flips[i].offsetWidth) return;
  if (i === o.shown) return;
  o.flips[o.shown]?.classList.remove("up");
  o.thumbs[o.shown]?.classList.remove("up");
  o.flips[i].classList.add("up");
  o.thumbs[i]?.classList.add("up");
  o.shown = i;
  const d = byId.get(o.flips[i].hash.slice(1));
  o.now[0].textContent = d.title;
  o.now[1].textContent = `${i + 1} / ${o.flips.length}`;
  if (o.kind === "brand") o.word.firstElementChild.style.setProperty("--fill", `url("${fillOf(d)}")`);
};
const fillOf = (d) => new URL(src(d, d.sizes[1] ?? d.sizes[0]), location.href).href;
const flipbook = (o) => {
  // Load the brand pictures before they are needed, so the word never blinks.
  if (o.kind === "brand" && !o.ready) o.ready = o.thumbs.map((a) => Object.assign(new Image(), { src: fillOf(byId.get(a.hash.slice(1))) }));
  show(o, o.held >= 0 ? o.held : Math.min(o.flips.length - 1, Math.floor(o.p * o.flips.length)));
  const a = o.flips[o.shown];
  a.style.transform = `translate(${(calm.matches ? 0.5 : o.p) * (a.parentElement.clientWidth - a.offsetWidth)}px, -50%)`;
};
// Tees are screen printed: a line pulls down and prints the next over the last.
// The two are cut along the same line, so one never sits on top of the other.
const print = (o) => {
  const at = o.p * (o.flips.length - 1);
  const i = Math.min(o.flips.length - 2, Math.floor(at));
  const t = Math.min(1, Math.max(0, (at - i - 0.3) / 0.6));
  const f = loaded(o.flips[i + 1]) || !loaded(o.flips[i]) ? t * t * (3 - 2 * t) : 0;
  const pair = [o.flips[i], o.flips[i + 1]];
  o.flips.forEach((a) => a.classList.toggle("up", pair.includes(a)));
  const mid = pair[0].offsetTop;
  const tall = Math.max(pair[0].offsetHeight, pair[1].offsetHeight);
  const line = mid + (f - 0.5) * tall;
  pair.forEach((a, k) => {
    const h = a.offsetHeight;
    const cut = Math.min(h, Math.max(0, line - (mid - h / 2)));
    a.style.transform = `translate(${(a.parentElement.clientWidth - a.offsetWidth) / 2}px, -50%)`;
    a.style.clipPath = k ? `inset(0 0 ${h - cut}px)` : `inset(${cut}px 0 0)`;
  });
  const wide = Math.max(pair[0].offsetWidth, pair[1].offsetWidth);
  o.pull.style.width = `${wide + 48}px`;
  o.pull.style.transform = `translate(-50%, ${line}px)`;
  o.pull.style.opacity = f > 0 && f < 1 ? 1 : 0;
  const n = f > 0.5 ? i + 1 : i;
  if (n === o.shown) return;
  o.shown = n;
  o.now[0].textContent = byId.get(o.flips[n].hash.slice(1)).title;
  o.now[1].textContent = `${n + 1} / ${o.flips.length}`;
};
const belts = (o) => {
  const wide = o.stage.clientWidth;
  o.belts.forEach((b, i) => {
    const start = wide * 0.4;
    const end = Math.min(0, wide - b.scrollWidth);
    // The second belt is the first one mirrored, so they pass each other.
    const x = start + (end - start) * o.p;
    b.style.transform = `translateX(${i ? wide - b.scrollWidth - x : x}px)`;
  });
};
const turn = (o, dt) => {
  const r = o.el.getBoundingClientRect();
  if (!o.near && r.top < innerHeight * 2.5 && r.bottom > -innerHeight) {
    o.near = true;
    o.el.querySelectorAll("img").forEach((img) => { img.loading = "eager"; });
  }
  if (r.bottom < 0 || r.top > innerHeight * 1.5) return;
  const goal = calm.matches ? 0 : Math.min(1, Math.max(0, o.stage.offsetTop / Math.max(1, o.el.offsetHeight - o.stage.offsetHeight)));
  o.p += (goal - o.p) * (1 - Math.exp(-dt * 14));
  if (Math.abs(goal - o.p) < 0.0004) o.p = goal;
  if (o.kind === "tees") print(o);
  else if (o.kind === "merch") belts(o);
  else flipbook(o);
};
// Point at a thumbnail and it fills the word.
openers.forEach((o) => {
  o.thumbs.forEach((a, i) => {
    a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") o.held = i; });
    a.addEventListener("pointerleave", () => { o.held = -1; });
  });
});
// The room takes a deep shade of the poster that is up.
let room = "";
const light = () => {
  const o = openers[0];
  const r = o.el.getBoundingClientRect();
  const on = r.top < innerHeight * 0.45 && r.bottom > innerHeight * 0.6 && o.shown >= 0;
  const tone = on ? tones[o.flips[o.shown].hash.slice(1)] : "";
  if (tone === room) return;
  room = tone;
  if (tone) root.style.setProperty("--room", tone);
  else root.style.removeProperty("--room");
};

let before = performance.now();
const frame = (t) => {
  const dt = Math.min(0.05, (t - before) / 1000);
  before = t;
  if (!viewer.open) {
    openers.forEach((o) => turn(o, dt));
    light();
    if (drift && !resting && !grab && scrollY < innerHeight) {
      const end = lead.scrollWidth - lead.clientWidth;
      at = Math.min(end, Math.max(0, at + drift * 28 * dt));
      if (at >= end) drift = -1;
      else if (at <= 0) drift = 1;
      lead.scrollLeft = at;
    } else at = lead.scrollLeft;
  }
  requestAnimationFrame(frame);
};

// --- one design at a time. The address holds its id, so each can be shared --
let current = null;
let pushed = false;

// Click the design to go into its detail, move to look around, click to leave.
const art = document.querySelector(".v-art");
const zoom = (e) => {
  const img = $("v-img");
  if (!e) { art.classList.remove("in"); img.style.transformOrigin = ""; return; }
  const r = art.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  img.style.transformOrigin = `${x * 100}% ${y * 100}%`;
};
$("v-img").addEventListener("click", (e) => {
  if (art.classList.contains("in")) return zoom(null);
  zoom(e);
  art.classList.add("in");
});
art.addEventListener("pointermove", (e) => { if (art.classList.contains("in")) zoom(e); });

const render = (d) => {
  current = d;
  const img = $("v-img");
  img.removeAttribute("srcset");
  img.width = d.w;
  img.height = d.h;
  img.sizes = "(max-width: 760px) 100vw, 72vw";
  img.srcset = d.sizes.map((w) => `${src(d, w)} ${w}w`).join(", ");
  img.src = src(d, d.sizes.at(-1));
  img.alt = `${d.title}, ${d.client}`;
  $("v-title").textContent = d.title;
  $("v-note").textContent = d.note;
  $("v-client").textContent = d.client;
  $("v-tools").textContent = d.tools;
  $("v-full").href = src(d, d.sizes.at(-1));
  const link = $("v-link");
  link.hidden = !d.link;
  if (d.link) { link.href = d.link; link.textContent = d.link.replace("https://", ""); }
  const family = data.filter((x) => x.key === d.key);
  $("v-more").replaceChildren(...(family.length < 2 ? [] : family.map((x) => {
    const a = document.createElement("a");
    a.href = `#${x.id}`;
    a.style.setProperty("--ar", x.w / x.h);
    if (x === d) a.setAttribute("aria-current", "true");
    const t = new Image();
    t.src = src(x, x.sizes[0]);
    t.alt = x.title;
    a.append(t);
    return a;
  })));
  viewer.scrollTop = 0;
  zoom(null);
};

// Grow the picture out of the wall (and back) where the browser supports it.
const morph = (from, to, change) => {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  if (from) from.style.viewTransitionName = "art";
  const t = document.startViewTransition(() => {
    if (from) from.style.viewTransitionName = "";
    change();
    const el = to();
    if (el) el.style.viewTransitionName = "art";
  });
  t.finished.finally(() => { const el = to(); if (el) el.style.viewTransitionName = ""; });
};
const seen = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const thumb = (d) => {
  const img = linkOf.get(d.id).querySelector("img");
  return seen(img) ? img : null;
};
const onCover = () => scrollY < innerHeight * 0.5;

const sync = () => {
  const d = byId.get(location.hash.slice(1));
  if (d && !viewer.open) morph(thumb(d), () => $("v-img"), () => { render(d); viewer.showModal(); });
  else if (d && d !== current) render(d);
  else if (!d && viewer.open) {
    const last = current;
    current = null;
    // Opened from the opening row: stay there. Otherwise show where it sits.
    if (!onCover() && !thumb(last)) linkOf.get(last.id).scrollIntoView({ block: "center", behavior: "instant" });
    const back = thumb(last);
    morph($("v-img"), () => back, () => {
      viewer.close();
      linkOf.get(last.id).focus({ preventScroll: true });
    });
    pushed = false;
  }
};
addEventListener("popstate", sync);

document.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const a = e.target.closest('a[href^="#"]');
  const d = a && byId.get(a.hash.slice(1));
  if (!d) return;
  e.preventDefault();
  if (viewer.open) history.replaceState(null, "", a.hash);
  else { history.pushState(null, "", a.hash); pushed = true; }
  sync();
});

const step = (n) => {
  const next = data[(data.indexOf(current) + n + data.length) % data.length];
  history.replaceState(null, "", `#${next.id}`);
  sync();
};
const close = () => {
  if (pushed) return history.back();
  history.replaceState(null, "", location.pathname + location.search);
  sync();
};
$("v-prev").addEventListener("click", () => step(-1));
$("v-next").addEventListener("click", () => step(1));
$("v-close").addEventListener("click", close);
viewer.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});

let lastWidth = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  layout();
  fitWords();
});
layout();
fitWords();
document.fonts.ready.then(fitWords);
sync();
requestAnimationFrame(frame);
