"use client";

import { useRef } from "react";
import Image from "next/image";
import { PORTFOLIOS } from "../lib/site";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";

gsap.registerPlugin(ScrollTrigger);

const CAPABILITIES = [
  ["Video", ["Editing", "Motion graphics", "YouTube explainers", "Short films", "AI video"]],
  ["Design", ["Brand identity", "Social launches", "Posters", "Apps & websites", "T-shirts & merch"]],
  ["Tools", ["Premiere Pro", "After Effects", "Photoshop", "Illustrator", "Figma", "AI image & video tools"]],
];

const CLIENTS = ["Doerte", "Shopfloor", "kashreyy", "NuVista AI", "Verasana", "Pantheon", "Matrix Trade Institute", "Ehsaas Dramatics Society"];

export default function About() {
  const ref = useRef(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      ".about-photo img",
      { scale: 1.15, yPercent: -5 },
      { scale: 1.15, yPercent: 5, ease: "none", scrollTrigger: { trigger: ".about-photo", start: "top bottom", end: "bottom top", scrub: true } }
    );
    gsap.from(".about-reveal", {
      y: 40,
      opacity: 0,
      duration: 1.2,
      stagger: 0.1,
      ease: "expo.out",
      scrollTrigger: { trigger: ref.current, start: "top 70%" },
    });
  }, { scope: ref });

  return (
    <section ref={ref} id="about" className="px-5 md:px-10 pt-32 pb-24 md:pt-44 md:pb-40">
      <div className="flex items-end justify-between border-t border-line pt-5 mb-12 md:mb-20 text-[13px] md:text-sm">
        <h1 className="font-medium">About</h1>
        <a href="/vishal-kumar-cv.pdf" target="_blank" rel="noreferrer" className="-my-3 py-3 text-mute hover:text-fg transition-colors">Download CV ↗</a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-6">
        <div className="md:col-span-4">
          <div className="about-photo relative aspect-[4/5] overflow-hidden rounded-3xl bg-bg-raised">
            <Image src="/assets/profile.jpg" alt="Vishal Kumar" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6 flex flex-col justify-between gap-16">
          <div>
            <p className="about-reveal text-3xl md:text-[2.9vw] leading-[1.1] tracking-[-0.03em] font-light">
              I&apos;m Vishal, a designer and video editor from India. I build the brand and cut the film, so the two always feel like one idea.
            </p>
            <div className="about-reveal mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 text-mute leading-relaxed max-w-[68ch]">
              <p>
                I started behind a camera, running my college photography club, making short films and leading publicity for Bitotsav ’26. That campaign reached 5.3M+ on Instagram, and about 10,000 people came on the final day.
              </p>
              <p>
                Now I make launch carousels and merch for agencies, explainers for YouTube channels, and reels that travel. I also design apps, brands and merch as my own concept projects, and each has its own portfolio. I take commissions worldwide.
              </p>
            </div>
          </div>

          <div className="about-reveal grid grid-cols-2 md:grid-cols-3 gap-8 text-sm">
            {CAPABILITIES.map(([title, items]) => (
              <div key={title}>
                <p className="text-mute mb-3">{title}</p>
                <ul className="space-y-1.5">
                  {items.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <div className="about-reveal border-t border-line pt-5 text-sm">
            <p className="text-mute mb-3">Worked with</p>
            <p className="leading-relaxed">{CLIENTS.join(", ")}</p>
            <p className="mb-1 mt-8 text-mute">My other portfolios</p>
            <p className="flex flex-wrap gap-x-6">
              {PORTFOLIOS.map(([name, href]) => <a key={href} href={href} className="py-2 transition-colors hover:text-mute">{name} ↗</a>)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
