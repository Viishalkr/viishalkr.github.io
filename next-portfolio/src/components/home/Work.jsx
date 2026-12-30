"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SanityImage from "../SanityImage";
import LazyVideo from "../LazyVideo";
import { posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";
import { page, sideways } from "../../lib/sideways";

// How many pixels the rows travel for each pixel scrolled.
const PACE = 1.9;

// Every piece, never cropped. On a wide screen the list stays put while two
// rows of cards travel past as you scroll; on a phone they are a plain grid.
export default function Work({ cards, kinds }) {
  const root = useRef(null), rail = useRef(null), count = useRef(null), line = useRef(null);
  const [kind, setKind] = useState("all");
  const list = kind === "all" ? cards : cards.filter((c) => c.kind === kind);
  const has = new Set();

  useEffect(() => {
    const el = root.current, track = rail.current;
    const wide = window.matchMedia("(min-width: 768px) and (min-height: 560px)");
    let travel = 0, raf = 0, x = 0, goal = 0, mids = [];
    const measure = () => {
      if (!line.current) return;
      const on = wide.matches && !prefersReducedMotion();
      el.classList.toggle("rides", on);
      track.style.transform = "";
      // Two rows rarely end level: stretch the last card of the shorter one.
      const links = [...track.querySelectorAll("a")];
      links.forEach((a) => { a.style.gridColumn = ""; });
      if (on) {
        const ends = [];
        for (const a of links) {
          const row = ends.find((r) => Math.abs(r.top - a.offsetTop) < 4) ?? (ends.push({ top: a.offsetTop, right: 0 }), ends.at(-1));
          if (a.offsetLeft + a.offsetWidth > row.right) Object.assign(row, { right: a.offsetLeft + a.offsetWidth, last: a });
        }
        ends.sort((p, q) => p.right - q.right);
        if (ends.length === 2 && ends[1].right - ends[0].right > 20) {
          const a = ends[0].last, one = parseFloat(getComputedStyle(track).gridAutoColumns);
          const tall = !a.classList.contains("col-span-2");
          a.style.gridColumn = `span ${(tall ? 1 : 2) + Math.round((ends[1].right - ends[0].right) / (one + 12))}`;
        }
      }
      travel = on ? Math.max(0, track.scrollWidth - track.parentElement.clientWidth) : 0;
      el.style.height = on ? `calc(100vh + ${travel / PACE}px)` : "";
      mids = [...track.querySelectorAll("a")].map((a) => a.offsetLeft + a.offsetWidth / 2);
      read();
      x = goal;
      put();
    };
    const put = () => {
      if (!line.current) return;
      if (travel) track.style.transform = `translate3d(${-x}px, 0, 0)`;
      const p = travel ? x / travel : 1;
      line.current.style.transform = `scaleX(${p})`;
      count.current.textContent = mids.filter((m) => m < x + track.parentElement.clientWidth).length;
    };
    const read = () => { goal = Math.max(0, Math.min(travel, -el.getBoundingClientRect().top * PACE)); };
    const tick = () => {
      x += (goal - x) * 0.22;
      if (Math.abs(goal - x) < 0.3) x = goal;
      put();
      raf = x === goal ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => { if (!travel) return; read(); raf ||= requestAnimationFrame(tick); };
    // Bring a card into view: from a project's close button or with the Tab key.
    const show = (card) => {
      if (!travel || !card) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + Math.min(travel, Math.max(0, card.offsetLeft - 40)) / PACE, behavior: "instant" });
    };
    const onFocus = (e) => { if (e.target.matches(":focus-visible")) show(e.target); };
    measure();
    if (window.location.hash.startsWith("#w-")) show(document.getElementById(window.location.hash.slice(1)));
    const ro = new ResizeObserver(measure);
    ro.observe(track.parentElement);
    window.addEventListener("scroll", onScroll, { passive: true });
    // Dragged or swiped sideways, the rows stay under the hand.
    const unpull = sideways(track.parentElement, { section: el, lenis: () => page.lenis, pace: () => 1 / PACE, swipe: () => 1 / PACE, on: () => travel > 0 });
    track.addEventListener("focusin", onFocus);
    return () => {
      ro.disconnect();
      unpull();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      track.removeEventListener("focusin", onFocus);
    };
  }, [kind]);

  const choose = (k) => {
    setKind(k);
    if (root.current.classList.contains("rides")) window.scrollTo({ top: root.current.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
  };

  return (
    <section ref={root} id="work" aria-labelledby="h-work" className="group/work relative scroll-mt-0">
      <div className="px-4 pb-10 pt-24 group-[.rides]/work:sticky group-[.rides]/work:top-0 group-[.rides]/work:grid group-[.rides]/work:h-screen group-[.rides]/work:grid-cols-[clamp(13rem,19vw,18rem)_1fr] group-[.rides]/work:gap-8 group-[.rides]/work:overflow-clip group-[.rides]/work:pb-8 group-[.rides]/work:pt-28 group-[.rides]/work:pr-0 md:px-10">
        <div className="flex flex-col">
          <h2 id="h-work" className="text-[clamp(2.4rem,3.9vw,3.9rem)] font-light leading-[1] tracking-[-0.05em]">All the work</h2>
          <div role="group" aria-label="Show" className="mb-8 mt-6 flex flex-wrap gap-1 group-[.rides]/work:mt-9 group-[.rides]/work:flex-col group-[.rides]/work:items-start">
            {kinds.map(([k, name]) => {
              const n = k === "all" ? cards.length : cards.filter((c) => c.kind === k).length;
              return n > 0 && (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)} className={`py-2 pr-5 text-[15px] transition-colors ${kind === k ? "text-fg" : "text-mute hover:text-fg"}`}>
                  {name} <span className="ml-1 text-sm text-mute tabular-nums">{n}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-auto hidden pb-1 group-[.rides]/work:block">
            <p className="text-sm text-mute tabular-nums"><span ref={count} className="text-2xl font-light text-fg">0</span> of {list.length}</p>
            <span aria-hidden className="mt-3 block h-px bg-line"><i ref={line} className="block h-full origin-left scale-x-0 bg-fg" /></span>
          </div>
        </div>
        <div className="min-w-0 group-[.rides]/work:overflow-clip">
          <ul ref={rail} className="relative grid grid-flow-row-dense grid-cols-2 gap-2 group-[.rides]/work:h-full group-[.rides]/work:w-max group-[.rides]/work:auto-cols-[clamp(15rem,19.5vw,21rem)] group-[.rides]/work:grid-flow-col-dense group-[.rides]/work:grid-cols-none group-[.rides]/work:grid-rows-2 group-[.rides]/work:gap-3 group-[.rides]/work:pr-10 md:grid-cols-3">
            {list.map((c) => {
              const id = has.has(c.slug) ? undefined : `w-${c.slug}`;
              has.add(c.slug);
              return (
                <li key={`${c.slug}${c.src}`} className="contents">
                  <Link id={id} href={c.href ?? `/work/${c.slug}`} target={c.away ? "_blank" : undefined} rel={c.away ? "noreferrer" : undefined} prefetch={c.href ? false : undefined} className={`${c.wide ? "col-span-2" : ""} shot group flex min-h-0 scroll-mt-28 flex-col rounded-xl bg-bg-raised p-2.5 md:p-3.5`}>
                    <span className={`${c.wide ? "aspect-video" : "aspect-[4/5]"} relative block min-h-0 flex-1 overflow-hidden rounded-md group-[.rides]/work:aspect-auto`}>
                      {c.previewUrl ? (
                        <LazyVideo src={c.previewUrl} poster={posterUrl(c.src, 640)} className="absolute inset-0 h-full w-full object-contain" />
                      ) : (
                        <SanityImage src={c.src} alt="" fill sizes={c.wide ? "(min-width: 768px) 40vw, 92vw" : "(min-width: 768px) 20vw, 46vw"} className="object-contain" />
                      )}
                    </span>
                    <span className="mt-3 flex items-end justify-between gap-2">
                      <span className="min-w-0 leading-tight">
                        <span className="block text-[15px] md:truncate">{c.name}</span>
                        <span className="mt-0.5 block text-[13px] text-mute">{c.what}</span>
                      </span>
                      <span aria-hidden className="shrink-0 -translate-x-1 translate-y-1 text-lg font-light leading-none opacity-0 transition duration-500 ease-[var(--ease-expo)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden">↗</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
