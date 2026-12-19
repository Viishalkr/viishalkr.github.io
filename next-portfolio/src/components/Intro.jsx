"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";

gsap.registerPlugin(ScrollTrigger);

// A short statement whose words light up as it scrolls through the view.
export default function Intro({ text }) {
  const ref = useRef(null);
  const words = text.split(" ");

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      ".intro-word",
      { opacity: 0.18 },
      {
        opacity: 1,
        stagger: 0.05,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top 78%", end: "bottom 45%", scrub: true },
      }
    );
  }, { scope: ref });

  return (
    <section ref={ref} className="px-5 md:px-10 pt-28 md:pt-44 pb-24 md:pb-40">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <p className="md:col-span-3 text-[13px] md:text-sm text-mute pt-2">(About the work)</p>
        <p className="md:col-span-9 text-[8.5vw] md:text-[4.1vw] leading-[1.04] tracking-[-0.035em] font-medium">
          {words.map((w, i) => (
            <span key={i} className="intro-word">{w}{i < words.length - 1 ? " " : ""}</span>
          ))}
        </p>
      </div>
    </section>
  );
}
