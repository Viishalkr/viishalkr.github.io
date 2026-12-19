"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SanityImage from "./SanityImage";
import LazyVideo from "./LazyVideo";
import { prefersReducedMotion } from "../lib/motion";
import { posterUrl } from "../lib/media";

gsap.registerPlugin(ScrollTrigger);

const label = (p) => (p.category === "VIDEO" ? "Video & motion" : "Brand & design");
const shortTitle = (t) => t.split(" — ")[0];
const detail = (t) => t.split(" — ")[1];

function Media({ item, sizes, className = "" }) {
  if (item.category === "VIDEO" && (item.previewUrl || item.videoUrl)) {
    return (
      <LazyVideo
        src={item.previewUrl || item.videoUrl}
        poster={posterUrl(item.src, 1200)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }
  if (!item.src) return null;
  return (
    <SanityImage
      src={item.src}
      alt={item.title}
      fill
      sizes={sizes}
      placeholder={item.lqip ? "blur" : "empty"}
      blurDataURL={item.lqip || undefined}
      className={`object-cover ${className}`}
    />
  );
}

// Layout of the four large featured pieces: [column span, aspect ratio].
const FEATURE_LAYOUT = [
  ["md:col-span-12", "aspect-[4/5] md:aspect-[21/9]"],
  ["md:col-span-7", "aspect-[4/5] md:aspect-[4/3]"],
  ["md:col-span-5 md:mt-40", "aspect-[4/5]"],
  ["md:col-span-8 md:col-start-3", "aspect-[4/5] md:aspect-[16/9]"],
];

function Feature({ item, index }) {
  const [span, aspect] = FEATURE_LAYOUT[index];
  return (
    <Link href={`/work/${item.slug}`} data-cursor="View" className={`feature group block ${span}`}>
      <div className={`relative overflow-hidden bg-bg-raised ${aspect}`}>
        <div className="feature-media absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.035]">
          <Media item={item} sizes={index === 0 ? "100vw" : "(min-width: 768px) 60vw, 100vw"} />
        </div>
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-6 text-sm md:text-base">
        <p className="font-medium">
          {shortTitle(item.title)}
          {detail(item.title) && <span className="text-mute"> — {detail(item.title)}</span>}
        </p>
        <p className="text-mute whitespace-nowrap">{label(item)}</p>
      </div>
    </Link>
  );
}

// Photography lives in its own section below.
export default function PortfolioGrid({ projects: all = [] }) {
  const projects = all.filter((p) => p.category !== "PHOTOGRAPHY");
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const rootRef = useRef(null);
  const previewRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const list = projects.filter((p) => filter === "ALL" || p.category === filter);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.utils.toArray(".feature").forEach((el) => {
      gsap.from(el, {
        y: 80,
        opacity: 0,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
      gsap.fromTo(
        el.querySelector(".feature-media > *"),
        { yPercent: -6, scale: 1.12 },
        { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } }
      );
    });

    const preview = previewRef.current;
    if (!preview) return;
    const x = gsap.quickTo(preview, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(preview, "y", { duration: 0.6, ease: "power3" });
    const index = rootRef.current.querySelector(".work-index");
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
    };
    index.addEventListener("pointermove", move);
    return () => index.removeEventListener("pointermove", move);
  }, { scope: rootRef });

  const tabs = [
    ["ALL", "All", projects.length],
    ["VIDEO", "Video & motion", projects.filter((p) => p.category === "VIDEO").length],
    ["DESIGN", "Brand & design", projects.filter((p) => p.category === "DESIGN").length],
  ];

  return (
    <section ref={rootRef} id="work" className="px-5 md:px-10 pb-24 md:pb-40 scroll-mt-16">
      <div className="flex items-end justify-between border-t border-line pt-5 mb-10 md:mb-16 text-[13px] md:text-sm">
        <p className="font-medium">Selected work</p>
        <p className="text-mute">2024 — 2026</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-16 md:gap-y-28">
        {featured.map((item, i) => (
          <Feature key={item._id} item={item} index={i} />
        ))}
      </div>

      {/* Full index */}
      <div className="mt-28 md:mt-48">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12">
          <h2 className="text-5xl md:text-[7vw] font-medium tracking-[-0.05em] leading-[0.9]">
            Index <sup className="text-mute text-lg md:text-2xl tracking-normal align-top">{projects.length}</sup>
          </h2>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] md:text-sm" role="group" aria-label="Filter projects">
            {tabs.map(([value, text, n]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
                className={`py-2 transition-colors ${filter === value ? "text-fg" : "text-mute hover:text-fg"}`}
              >
                {text} <span className="tabular-nums text-mute">({n})</span>
              </button>
            ))}
          </div>
        </div>

        <ul className="work-index border-t border-line" onPointerLeave={() => setHovered(null)}>
          {list.map((item, i) => (
            <li key={item._id}>
              <Link
                href={`/work/${item.slug}`}
                data-cursor="View"
                onPointerEnter={() => setHovered(item)}
                className={`group grid grid-cols-[2rem_1fr_auto] md:grid-cols-12 items-center gap-4 md:gap-6 border-b border-line py-4 md:py-6 transition-colors duration-300 ${hovered && hovered._id !== item._id ? "md:text-mute" : ""}`}
              >
                <span className="md:col-span-1 text-[13px] text-mute tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="md:col-span-6 text-lg md:text-3xl font-medium tracking-[-0.03em] transition-transform duration-500 ease-[var(--ease-expo)] md:group-hover:translate-x-3">
                  {shortTitle(item.title)}
                  <span className="block md:hidden text-[13px] font-normal tracking-normal text-mute mt-0.5">{label(item)}</span>
                </span>
                <span className="hidden md:block md:col-span-3 text-sm text-mute">{detail(item.title) || item.tagline}</span>
                <span className="hidden md:block md:col-span-2 text-sm text-mute text-right">{label(item)}</span>
                {/* Phones get a thumbnail instead of the floating preview */}
                <span className="md:hidden relative block h-14 w-14 overflow-hidden bg-bg-raised">
                  {item.src && <SanityImage src={item.src} alt="" fill sizes="56px" className="object-cover" />}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Floating preview for the index (desktop) */}
      <div
        ref={previewRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-40 hidden md:block w-[22vw] max-w-[360px] aspect-[4/3] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-bg-raised transition-[opacity,scale] duration-500 ease-[var(--ease-expo)] ${hovered ? "opacity-100 scale-100" : "opacity-0 scale-75"}`}
      >
        {/* Every cover is loaded up front so switching rows is instant */}
        {list.map((item) =>
          item.src ? (
            <SanityImage
              key={item._id}
              src={item.src}
              alt=""
              fill
              sizes="360px"
              className={`object-cover transition-opacity duration-300 ${hovered?._id === item._id ? "opacity-100" : "opacity-0"}`}
            />
          ) : null
        )}
        {hovered?.category === "VIDEO" && hovered.previewUrl && (
          <div className="absolute inset-0">
            <Media key={hovered._id} item={hovered} sizes="360px" />
          </div>
        )}
      </div>
    </section>
  );
}
