"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import SanityImage from "../SanityImage";
import { prefersReducedMotion } from "../../lib/motion";

export default function Proof({ project }) {
  const [at, setAt] = useState(0);
  const shots = project.gallery;
  const box = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => {
      const r = box.current?.getBoundingClientRect();
      if (r && r.top < window.innerHeight && r.bottom > 0) setAt((a) => (a + 1) % shots.length);
    }, 1900);
    return () => clearInterval(id);
  }, [shots.length]);

  return (
    <section id={`w-${project.slug}`} className="proof relative scroll-mt-16 px-6 py-28 md:py-48">
      <div className="mx-auto grid max-w-[68rem] items-center gap-12 md:grid-cols-[1.05fr_1fr] md:gap-20">
        <Link ref={box} href={`/work/${project.slug}`} aria-label="Open the KASHISH reel" className="relative block aspect-[5/4] overflow-hidden rounded-2xl bg-night shadow-[0_30px_80px_oklch(0.3_0.03_280/0.22)] ring-[6px] ring-white">
          {shots.map((s, i) => {
            const d = (i - at + shots.length) % shots.length;
            return (
              <span key={s.src} className="absolute inset-0 transition-[clip-path] duration-[900ms] ease-[var(--ease-expo)]" style={{ zIndex: d === 0 ? 2 : d === shots.length - 1 ? 1 : 0, clipPath: d === 0 || d === shots.length - 1 ? "inset(0 0 0 0)" : "inset(0 0 0 100%)" }}>
                <SanityImage src={s.src} alt={i === 0 ? s.alt : ""} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
              </span>
            );
          })}
        </Link>
        <div>
          <p className="text-[clamp(1.4rem,2.1vw,1.9rem)] leading-[1.35] tracking-[-0.025em]">
            A 16-second reel, one caption and a strong first frame. It passed <span className="whitespace-nowrap">3.6 million</span> views on Instagram, all of them organic.
          </p>
          <p className="mt-6 text-[15px] text-mute"><span className="text-fg">KASHISH</span>, editing and colour</p>
          <Link href={`/work/${project.slug}`} className="group mt-7 inline-block rounded-full bg-bg-raised px-5 py-3 text-[15px] transition-colors hover:bg-line">
            Watch the reel <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
