"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "../../lib/motion";

const CHECKS = [
  ["One idea", "Every piece starts from a single thought"],
  ["The first second", "A strong first frame, or people scroll past"],
  ["Sound off", "It has to make sense on mute"],
  ["Same brand", "The poster and the video match"],
];
const RING = ["Logos", "Posters", "Merch", "Reels", "Explainers", "Motion"];

export default function Ideas() {
  const ring = useRef(null);
  useEffect(() => {
    const el = ring.current;
    const tags = [...el.querySelectorAll("[data-tag]")];
    const place = (turn) => {
      const r = el.clientWidth * 0.405;
      tags.forEach((t, i) => {
        const a = turn + (i / tags.length) * Math.PI * 2;
        t.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`;
      });
    };
    place(-0.5);
    if (prefersReducedMotion()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      const tick = (now) => {
        place(-0.5 + now * 0.00012);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section className="px-3 py-16 md:px-6 md:py-28" aria-label="How I think">
      <h2 className="text-center text-[clamp(1.8rem,3.4vw,3.1rem)] leading-[1.1] tracking-[-0.045em]">
        What I check <br /><span className="text-mute">before anything leaves my desk</span>
      </h2>
      <div className="mx-auto mt-12 grid max-w-[74rem] gap-3 md:mt-16 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl bg-bg-raised p-5 md:p-9">
          <ul className="space-y-2">
            {CHECKS.map(([a, b]) => (
              <li key={a} className="flex items-center justify-between gap-4 rounded-2xl bg-bg px-5 py-4">
                <span><span className="block text-[17px] tracking-[-0.015em]">{a}</span><span className="block text-sm text-mute">{b}</span></span>
                <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden><circle cx="12" cy="12" r="12" fill="oklch(0.68 0.17 150)" /><path d="M7 12.500l3.400 3.300L17 9" fill="none" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-[44ch] leading-relaxed text-mute">Good design does one job quickly. If a poster or a reel needs explaining, I go back and make it simpler.</p>
        </div>
        <div className="flex flex-col justify-between rounded-3xl bg-bg-raised p-5 md:p-9">
          <div ref={ring} className="relative mx-auto aspect-square w-full max-w-[23rem]">
            <span className="absolute inset-[9.500%] rounded-full border-[clamp(18px,2.600vw,34px)] border-bg shadow-[0_14px_40px_oklch(0.3_0.03_280/0.09),inset_0_10px_30px_oklch(0.3_0.03_280/0.06)]" />
            <span className="absolute left-1/2 top-1/2 h-[30%] w-[30%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
              <Image src="/assets/profile.jpg" alt="" fill sizes="120px" className="object-cover object-[50%_30%]" />
            </span>
            {RING.map((t) => (
              <span key={t} data-tag className="absolute left-1/2 top-1/2 whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-sm text-bg">{t}</span>
            ))}
          </div>
          <p className="mt-8 max-w-[44ch] leading-relaxed text-mute">I build the brand and cut the film, so the logo, the post and the video always feel like one idea.</p>
        </div>
      </div>
    </section>
  );
}
