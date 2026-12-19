"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";
import Stamp from "./Stamp";

const TICKER = ["Brand design", "Motion graphics", "Video editing", "Posters", "Short films", "YouTube explainers", "Merch"];

export default function Hero({ tagline }) {
  const containerRef = useRef(null);
  const mediaRef = useRef(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    gsap.from(".reveal-text", {
      y: 60,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: "expo.out",
    });

    gsap.from(mediaRef.current, {
      rotate: 9,
      y: 40,
      opacity: 0,
      duration: 1.1,
      ease: "expo.out",
      delay: 0.15,
    });

    const imageX = gsap.quickTo(mediaRef.current, "x", { duration: 0.8, ease: "power3" });
    const imageY = gsap.quickTo(mediaRef.current, "y", { duration: 0.8, ease: "power3" });

    const handleMouseMove = (e) => {
      imageX((e.clientX / window.innerWidth - 0.5) * 24);
      imageY((e.clientY / window.innerHeight - 0.5) * 24);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, { scope: containerRef });

  return (
    <main ref={containerRef} className="relative min-h-screen overflow-hidden bg-paper pt-24 md:pt-32 flex flex-col justify-between">

      {/* Halftone corner, like a printed poster background */}
      <div aria-hidden="true" className="halftone absolute -top-10 -right-10 w-[55vw] h-[70vh] text-red/20 [mask-image:radial-gradient(ellipse_at_top_right,black_20%,transparent_70%)]" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-12 mt-4 md:mt-14 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-8 items-center">

        {/* Type */}
        <div className="lg:col-span-7">
          <p className="reveal-text font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-6 flex items-center gap-3">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-red" aria-hidden="true" />
            Design + video, one person
          </p>

          <h1 className="font-display uppercase text-[19vw] sm:text-[15vw] lg:text-[8.6vw] xl:text-[8.2rem] leading-[0.9] tracking-tight select-none">
            <span className="reveal-text block">
              <span className="title-box bg-ink text-paper">Vishal</span>
            </span>
            <span className="reveal-text block mt-[0.06em] ml-[0.5em]">
              <span className="title-box bg-red text-print -rotate-2 inline-block">Kumar</span>
            </span>
          </h1>

          <p className="reveal-text mt-8 md:mt-10 max-w-xl text-base md:text-lg leading-relaxed text-ink-soft">
            {tagline}
          </p>

          <div className="reveal-text mt-8 md:mt-10 flex flex-col sm:flex-row gap-4 sm:items-center">
            <a
              href="#work"
              className="print-shadow inline-flex justify-center items-center gap-2 bg-ink text-paper font-mono text-sm font-bold tracking-widest uppercase px-7 py-4 transition-transform duration-300 ease-[var(--ease-expo)] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              See the work ↓
            </a>
            <a
              href="#contact"
              className="inline-flex justify-center items-center font-mono text-sm font-bold tracking-widest uppercase px-2 py-4 underline decoration-red decoration-2 underline-offset-[6px] hover:text-red transition-colors"
            >
              Start a project →
            </a>
          </div>
        </div>

        {/* Pinned photo */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end pb-6">
          <div ref={mediaRef} className="relative w-[78%] sm:w-[60%] lg:w-full max-w-[400px] rotate-[2.5deg] will-change-transform">
            <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-3" aria-hidden="true" />
            <figure className="relative bg-print p-3 pb-12 md:p-4 md:pb-14 shadow-[0_18px_40px_-12px_oklch(0.2_0.012_55/0.45)]">
              <div className="relative aspect-[4/5] overflow-hidden bg-paper-deep">
                <Image
                  src="/assets/profile.jpg"
                  alt="Portrait of Vishal Kumar"
                  fill
                  preload
                  sizes="(min-width: 1024px) 400px, 80vw"
                  className="object-cover"
                />
                <div aria-hidden="true" className="halftone absolute inset-0 text-ink/25 mix-blend-multiply [mask-image:linear-gradient(to_top_left,black_0%,transparent_45%)]" />
              </div>
              <figcaption className="absolute bottom-3 md:bottom-4 left-4 right-4 font-mono text-[11px] md:text-xs tracking-wider uppercase text-ink-soft flex justify-between">
                <span>Fig. 01: Vishal Kumar</span>
                <span>Designer / Editor</span>
              </figcaption>
            </figure>
            <Stamp className="absolute z-10 -top-12 -left-10 md:-top-14 md:-left-16 w-24 h-24 md:w-32 md:h-32 text-red -rotate-12" />
          </div>
        </div>
      </div>

      {/* Ticker band */}
      <div className="relative z-10 mt-20 md:mt-24 mb-10 -mx-4 -rotate-[1.5deg] bg-red text-print py-3 md:py-4 overflow-hidden" aria-label="Services">
        <div className="ticker-track flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {TICKER.map((t) => (
                <li key={t} className="flex items-center font-display uppercase text-2xl md:text-4xl tracking-wide whitespace-nowrap">
                  <span className="px-5 md:px-8">{t}</span>
                  <span aria-hidden="true" className="text-ink">✶</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </main>
  );
}
