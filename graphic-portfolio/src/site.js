import Lenis from "lenis";
import { startFilm } from "./film.js";
import { sideways } from "./sideways.js";

const links = [...document.querySelectorAll(".piece")];
const data = JSON.parse(document.getElementById("data").textContent);
const byId = new Map(data.map((d) => [d.id, d]));
const linkOf = new Map(links.map((a) => [a.hash.slice(1), a]));
const viewer = document.getElementById("viewer");
const $ = (id) => document.getElementById(id);
for (const d of data) linkOf.get(d.id).querySelector("img").style.background = `url(data:image/webp;base64,${d.tiny}) 0 0 / 100% 100%`;
const phone = matchMedia("(max-width: 760px)");
const calm = matchMedia("(prefers-reduced-motion: reduce)");
// A mouse wheel moves the page in jumps: glide between them instead.
const lenis = calm.matches ? null : new Lenis({ lerp: 0.085, autoRaf: true, prevent: (el) => el.nodeName === "DIALOG" });
// The ribbon also moves left and right, by finger, mouse or trackpad.
if (lenis) sideways(document.querySelector("#film .pin"), { section: $("film"), lenis: () => lenis, pace: () => (phone.matches ? 2.6 : 1.4) });
const src = (d, w) => `img/${d.id}-${w}.webp`;

// --- rows: every row full, heights as close as possible to the target --------
const layout = () => {
  for (const wall of document.querySelectorAll(".wall")) {
    const items = [...wall.children].filter((a) => !a.hidden);
    const list = items.map((a) => byId.get(a.hash.slice(1)));
    const width = wall.clientWidth;
    const gap = parseFloat(getComputedStyle(wall).columnGap);
    const target = phone.matches ? width * 0.62 : Math.max(250, width * 0.21);
    const most = phone.matches ? 2 : 7;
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
    // a short list (two T-shirts) stays a sensible height instead of filling the row
    const least = phone.matches ? 0 : width / (target * 1.9);
    for (let end = list.length; end > 0; end = best[end].start) {
      const { start } = best[end], sum = Math.max(best[end].sum, least);
      for (let i = start; i < end; i++) {
        items[i].style.setProperty("--n", end - start - 1);
        items[i].style.setProperty("--share", list[i].w / list[i].h / sum);
      }
    }
    wall.classList.add("set");
  }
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
  return img.offsetWidth && seen(img) ? img : null;
};
const onFilm = () => scrollY < $("film").offsetHeight - innerHeight * 0.6;

const sync = () => {
  const d = byId.get(location.hash.slice(1));
  if (d && !viewer.open) morph(thumb(d), () => $("v-img"), () => { render(d); viewer.showModal(); });
  else if (d && d !== current) render(d);
  else if (!d && viewer.open) {
    const last = current;
    current = null;
    // Opened from the ribbon: stay there. Otherwise show where it sits.
    if (!onFilm() && !linkOf.get(last.id).offsetWidth) pick("all");
    if (!onFilm() && !thumb(last)) linkOf.get(last.id).scrollIntoView({ block: "center", behavior: "instant" });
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
// Swipe the picture for the next one, unless it is zoomed in.
let x0 = null, y0 = 0;
art.addEventListener("touchstart", (e) => { x0 = e.touches.length > 1 || art.classList.contains("in") ? null : e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
art.addEventListener("touchend", (e) => {
  if (x0 === null) return;
  const d = e.changedTouches[0].clientX - x0, v = e.changedTouches[0].clientY - y0; x0 = null;
  if (Math.abs(d) > 50 && Math.abs(d) > Math.abs(v)) step(d < 0 ? 1 : -1);
}, { passive: true });
viewer.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});


// --- show one kind of work -------------------------------------------------
const chips = [...document.querySelectorAll(".chips button")];
function pick(kind) {
  chips.forEach((b) => b.setAttribute("aria-pressed", b.dataset.pick === kind));
  tabs.forEach((a) => a.toggleAttribute("aria-current", a.dataset.pick === kind));
  links.forEach((a) => { a.hidden = kind !== "all" && a.dataset.kind !== kind; });
  layout();
}
chips.forEach((b) => b.addEventListener("click", () => pick(b.dataset.pick)));
const tabs = [...document.querySelectorAll("nav [data-pick]")];
tabs.forEach((a) => a.addEventListener("click", () => pick(a.dataset.pick)));

// --- messages: written here, sent from the visitor's own WhatsApp or email ---
const { email, phone: number } = document.body.dataset;
const send = (text, via) => {
  if (via === "email") location.href = `mailto:${email}?subject=${encodeURIComponent("Design project")}&body=${encodeURIComponent(text.replace(/\r?\n/g, "\r\n"))}`;
  else open(`https://wa.me/${number}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
};
$("brief").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const who = f.get("who").trim();
  send(`Hi Vishal${who ? `, this is ${who}` : ""}. ${f.get("need").trim()}`, e.submitter?.dataset.via);
});

let lastWidth = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  layout();
});
layout();
sync();
startFilm({
  ids: JSON.parse($("ribbon").textContent),
  byId, src, calm, phone,
  busy: () => viewer.open,
  open: (id) => { history.pushState(null, "", `#${id}`); pushed = true; sync(); },
});

// --- light and dark ---
document.querySelector(".mode").addEventListener("click", () => {
  const { classList } = document.documentElement;
  classList.add("turning");
  const night = classList.toggle("night");
  document.querySelector("[name=theme-color]").content = night ? "#101116" : "#ecebe6";
  try { localStorage.theme = night ? "dark" : "light"; } catch {}
  dispatchEvent(new Event("mode"));
  setTimeout(() => classList.remove("turning"), 430);
});
