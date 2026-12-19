"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";
import { posterUrl } from "../lib/media";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb) => {
  const mq = window.matchMedia(MOTION_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const wantsStill = () => window.matchMedia(MOTION_QUERY).matches || Boolean(navigator.connection?.saveData);

// Full-screen reel: plays each project's preview clip in turn, crossfading
// between two video elements so the next clip is already loaded.
export default function Hero({ tagline, reel = [] }) {
  const rootRef = useRef(null);
  const videos = useRef([]);
  const [index, setIndex] = useState(0);
  const [front, setFront] = useState(0);
  const still = useSyncExternalStore(subscribeMotion, wantsStill, () => false);
  const count = reel.length;

  // Load the clip after the current one into the hidden video.
  useEffect(() => {
    if (still || count < 2) return;
    const back = videos.current[1 - front];
    const next = reel[(index + 1) % count];
    if (back && back.getAttribute("src") !== next.previewUrl) {
      back.setAttribute("src", next.previewUrl);
      back.load();
    }
  }, [index, front, still, count]); // eslint-disable-line react-hooks/exhaustive-deps

  const advance = () => {
    if (count < 2) return;
    const back = videos.current[1 - front];
    back?.play().catch(() => {});
    setFront(1 - front);
    setIndex((i) => (i + 1) % count);
  };

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from(".hero-line", { yPercent: 110, duration: 1.4, ease: "expo.out", stagger: 0.08, delay: 0.1 });
    gsap.from(".hero-fade", { opacity: 0, y: 16, duration: 1.2, ease: "expo.out", delay: 0.5, stagger: 0.08 });
  }, { scope: rootRef });

  const current = reel[index];

  return (
    <main ref={rootRef} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-bg">
      {/* Reel */}
      <div className="absolute inset-0" aria-hidden="true">
        {still || count === 0 ? (
          current && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={posterUrl(current.src, 1920)} alt="" className="h-full w-full object-cover" />
          )
        ) : (
          [0, 1].map((slot) => (
            <video
              key={slot}
              ref={(el) => { videos.current[slot] = el; }}
              src={slot === 0 ? reel[0].previewUrl : undefined}
              poster={slot === 0 ? posterUrl(reel[0].src, 1920) : undefined}
              muted
              playsInline
              autoPlay={slot === 0}
              preload={slot === 0 ? "auto" : "metadata"}
              onEnded={slot === front ? advance : undefined}
              loop={count < 2}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${slot === front ? "opacity-100" : "opacity-0"}`}
            />
          ))
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-bg/40" />
      </div>

      {/* Copy */}
      <div className="relative z-10 flex h-full flex-col justify-end px-5 md:px-10 pb-6 md:pb-10">
        <div className="mb-6 md:mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <p className="hero-fade max-w-[36ch] text-base md:text-xl leading-snug text-fg/85">{tagline}</p>

          {current && (
            <Link
              href={`/work/${current.slug}`}
              data-cursor="Watch"
              className="hero-fade group flex items-center gap-4 text-[13px] md:text-sm"
            >
              <span className="tabular-nums text-fg/50">
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <span className="text-fg/50">Now playing</span>
              <span className="font-medium">{current.title.split(" — ")[0]}</span>
              <span className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>

        <h1 className="font-medium tracking-[-0.055em] leading-[0.82] text-[15.6vw] md:text-[16vw] -ml-[0.04em] whitespace-nowrap">
          <span className="line-mask"><span className="hero-line block">Vishal Kumar</span></span>
        </h1>
      </div>
    </main>
  );
}
