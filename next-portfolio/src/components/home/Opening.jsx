"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Showreel from "./Showreel";
import { startWall } from "./wall";
import { filmUrl, posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";
import { page, sideways } from "../../lib/sideways";

const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (t) => 1 - (1 - t) ** 3;

// Two scenes in one place. First an endless wall of work you can drag; the
// headline is one of its cards. Then the lights go down, a slit opens into a wide
// screen, and the films play with their credits.
export default function Opening({ cards, portfolios, numbers, credits }) {
  const root = useRef(null), canvas = useRef(null), say = useRef(null), ring = useRef(null), dock = useRef(null), film = useRef(null), feature = useRef(null), screen = useRef(null), foot = useRef(null), credit = useRef(null);
  const counts = useRef([]);
  const [near, setNear] = useState("");
  const router = useRouter();

  useEffect(() => {
    const el = root.current, view = canvas.current, calm = prefersReducedMotion();
    el.classList.toggle("still", calm);
    const phone = window.matchMedia("(max-width: 767px)").matches;
    // The still is on its way long before the film, so the screen never opens black.
    film.current.poster = phone ? posterUrl("/reel/loop-small.jpg", 1080) : posterUrl("/reel/loop.jpg", 1920);
    const wall = startWall({
      canvas: view, cards, url: posterUrl, phone, calm,
      onMove: (p) => { if (say.current) say.current.style.transform = `translate(-50%, -50%) translate3d(${p.x}px, ${p.y}px, 0)`; },
    });
    const box = view.parentElement;
    let w = window.innerWidth, h = box.clientHeight, raf = 0, before = -1, asked = false;
    const at = () => {
      raf = 0;
      if (!feature.current) return;
      const y = Math.max(0, -el.getBoundingClientRect().top) / h;
      if (y === before) return;
      before = y;
      wall?.scroll(calm ? 0 : y * h * 0.85, y > 0.6);
      wall?.run(!calm && !document.hidden && y < 1.05);
      if (y > 0.3 && !asked) { asked = true; setNear(filmUrl(phone ? "/reel/loop-small.mp4" : "/reel/loop.mp4")); }
      if (calm) return;
      const dark = clamp((y - 0.55) / 0.45), open = ease(clamp((y - 0.95) / 0.75)), rest = ease(clamp((y - 1.35) / 0.45));
      const f = feature.current;
      f.style.visibility = dark > 0 ? "visible" : "hidden";
      f.style.opacity = dark;
      screen.current.style.clipPath = open === 1 ? "none" : `inset(${50 - open * 50}% 0)`;
      film.current.style.transform = open === 1 ? "none" : `scale(${1.16 - open * 0.16})`;
      foot.current.style.opacity = rest;
      foot.current.style.transform = rest === 1 ? "none" : `translateY(${(1 - rest) * 28}px)`;
      const d = 1 - clamp((y - 0.45) / 0.3);
      dock.current.style.opacity = d;
      dock.current.style.visibility = d ? "visible" : "hidden";
      const n = ease(clamp((y - 1.35) / 0.6));
      counts.current.forEach((c, i) => { if (c) c.textContent = numbers[i][0] % 1 ? (numbers[i][0] * n).toFixed(1) : Math.round(numbers[i][0] * n); });
      const v = film.current;
      if (dark > 0 && y < 3.2) v.play?.().catch(() => {}); else v.pause();
    };
    const onScroll = () => { raf ||= requestAnimationFrame(at); };
    const onSize = () => {
      if (box.clientHeight === h && window.innerWidth === w) return;
      w = window.innerWidth; h = box.clientHeight; before = -1;
      wall?.size(); at();
    };
    const onHide = () => { before = -1; at(); };
    const onMode = () => wall?.colours();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onSize);
    window.addEventListener("mode", onMode);
    document.addEventListener("visibilitychange", onHide);
    at();

    // The credit under the screen follows the cut.
    const reel = film.current;
    let shot = 0, frame = 0;
    const name = () => {
      const i = Math.max(0, credits.findLastIndex(([from]) => reel.currentTime >= from - 0.02));
      if (i !== shot && credit.current) {
        shot = i;
        const [b, rest] = credit.current.firstChild.childNodes;
        b.textContent = credits[i][1];
        rest.textContent = credits[i][2];
        credit.current.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], 350);
      }
      if (reel.requestVideoFrameCallback) frame = reel.requestVideoFrameCallback(name);
    };
    if (reel.requestVideoFrameCallback) frame = reel.requestVideoFrameCallback(name);
    else reel.addEventListener("timeupdate", name);
    const unname = () => { reel.cancelVideoFrameCallback?.(frame); reel.removeEventListener("timeupdate", name); };
    // Over the film, left and right move it on like up and down do.
    const unpull = calm ? () => {} : sideways(feature.current, { section: el, lenis: () => page.lenis });
    if (!wall) return () => { unpull(); unname(); window.removeEventListener("scroll", onScroll); };

    const cursor = (e, text) => {
      const b = box.getBoundingClientRect(), r = ring.current;
      r.style.transform = `translate3d(${e.clientX - b.left}px, ${e.clientY - b.top}px, 0)`;
      r.firstChild.textContent = text;
      r.classList.toggle("on", e.pointerType === "mouse" && text !== "");
    };
    let across = false;
    const down = (e) => {
      if (e.button || e.target.closest("a,button")) return;
      across = e.pointerType !== "mouse";
      wall.grab(e);
      if (!across) box.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      const over = e.target.closest?.("a,button");
      const f = wall.drag(e, across);
      cursor(e, over ? "" : f ? "Open" : "Drag");
    };
    const up = (e) => {
      if (!wall.drop()) return;
      const f = wall.hit(e);
      if (f?.it.away) window.open(f.it.href, "_blank", "noopener");
      else if (f?.it.href) window.location.assign(f.it.href);
      else if (f) router.push(`/work/${f.it.slug}`);
    };
    const cancel = () => wall.drop();
    const out = () => { wall.leave(); ring.current?.classList.remove("on"); };
    // A sideways trackpad swipe slides the wall, the same as dragging it.
    const wheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      e.lenisStopPropagation = true;
      wall.slide(-e.deltaX * (e.deltaMode ? 30 : 1));
    };
    box.addEventListener("wheel", wheel, { passive: false });
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", cancel);
    box.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(raf);
      unpull();
      unname();
      wall.end();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onSize);
      window.removeEventListener("mode", onMode);
      document.removeEventListener("visibilitychange", onHide);
      box.removeEventListener("wheel", wheel);
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", cancel);
      box.removeEventListener("pointerleave", out);
    };
  }, [cards, credits, numbers, router]);

  return (
    <section ref={root} aria-label="Introduction">
      <div className="stage">
        <div className="pin bg-bg">
          <div className="wall still-wall absolute inset-0 select-none overflow-hidden">
            <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
            <div ref={say} className="say flex aspect-[4/5] flex-col justify-between" style={{ width: "var(--card, min(23.5vw, 52vh))", transform: "translate(-50%, -50%)", containerType: "inline-size" }}>
              <p className="flex items-center gap-3 text-[15px]">
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                  <Image src="/assets/profile.jpg" alt="" fill sizes="44px" preload className="object-cover object-[50%_30%]" />
                </span>
                <span className="leading-tight">Vishal Kumar<span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-mute"><i className="h-1.5 w-1.5 rounded-full bg-[#7fe08c]" />Open for work</span></span>
              </p>
              <h1 className="text-[20.5cqw] font-light leading-[0.96] tracking-[-0.055em]">I design the brand and edit the film</h1>
              <p className="text-[14px] leading-snug text-mute">Graphic designer and video editor in India, working worldwide</p>
            </div>
            <div ref={ring} aria-hidden className="dragger"><span>Drag</span></div>
          </div>
          <nav ref={dock} aria-label="My portfolios" className="dock absolute left-1/2 z-10 flex max-w-[calc(100vw-1rem)] -translate-x-1/2 items-center gap-0.5 rounded-full border border-line bg-bg/90 p-1.5 text-[13px] md:gap-1 md:text-[15px]">
            <a href="#work" className="whitespace-nowrap rounded-full bg-line px-2.5 py-2.5 min-[380px]:px-3 md:px-5">All work</a>
            {portfolios.map(([name, href]) => (
              <a key={href} href={href} className="whitespace-nowrap rounded-full px-1.5 py-2.5 transition-colors hover:bg-line min-[380px]:px-2 md:px-3 lg:px-5">{name.replace(" design", "")}<span className="max-md:hidden"> {name.endsWith("design") && "design"} <span className="text-mute">↗</span></span></a>
            ))}
            <a href="#brief" aria-label="Start a project" className="go grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl leading-none">+</a>
          </nav>
          <div ref={feature} className="feature dark invisible absolute inset-0 z-20 overflow-hidden bg-night text-white">
            <div className="room">
              <div ref={screen} className="screen">
                <video ref={film} src={near || undefined} onError={() => setNear((f) => f.replace("-hevc", ""))} muted loop playsInline preload="auto" aria-hidden />
              </div>
              <div ref={foot}>
                <p ref={credit} aria-hidden className="credit"><span><b>{credits[0][1]}</b>{credits[0][2]}</span></p>
                <div className="mt-7 flex flex-col gap-7 md:mt-9 md:flex-row md:items-end md:justify-between">
                  <div>
                    <h2 className="text-[clamp(2rem,3.1vw,3.2rem)] font-light leading-[1.04] tracking-[-0.045em]">Films, cut to be<br />watched twice</h2>
                    <div className="mt-4"><Showreel /></div>
                  </div>
                  <dl className="grid grid-cols-3 gap-4 md:gap-14">
                    {numbers.map(([n, unit, label], i) => (
                      <div key={label} className="flex max-w-[10.5rem] flex-col-reverse justify-end">
                        <dt className="mt-2 text-[13px] leading-snug text-white/60">{label}</dt>
                        <dd className="text-[clamp(1.6rem,2.2vw,2.3rem)] font-light leading-none tracking-[-0.04em] tabular-nums"><span ref={(e) => { counts.current[i] = e; }}>{n}</span>{unit}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
