"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";
import TornEdge from "./TornEdge";

gsap.registerPlugin(ScrollTrigger);

export default function About() {
  const sectionRef = useRef(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    gsap.from(".about-reveal", {
      y: 40,
      opacity: 0,
      duration: 1,
      stagger: 0.15,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
      }
    });
  }, { scope: sectionRef });

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative bg-paper text-ink py-24 md:py-36 px-6 md:px-12 z-20 scroll-mt-16"
    >
      <TornEdge className="text-paper" variant={1} />
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-x-10 xl:gap-x-16">

          <div className="lg:col-span-7">
            <p className="about-reveal font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-6">№ 02 / About</p>

            <h2 className="about-reveal font-display uppercase text-5xl md:text-7xl leading-[0.95] mb-10 md:mb-14">
              I design,<br />
              animate<br />
              <span className="title-box bg-red text-print -rotate-1 inline-block mt-1">and edit.</span>
            </h2>

            <div className="about-reveal space-y-6 text-base md:text-lg text-ink-soft leading-relaxed max-w-[62ch]">
              <p>
                I&apos;m a designer and video editor. I build brand identities and social launches for agencies, make motion graphics for brands, and edit long-form YouTube explainers, from the first frame to the final export.
              </p>
              <p>
                I got here through obsession: running the photography club, making short films, leading creative for a 10,000-person college festival. Today I work with clients like NuVista AI, Verasana, GoSwagger, Lenzzz, Shopfloor and kashreyy, and I use AI image and video tools alongside After Effects, Premiere Pro and Photoshop.
              </p>
              <p className="text-ink font-medium">
                Open to commissions worldwide: brand identities, social content, motion design and video editing.
              </p>
            </div>
          </div>

          {/* Capabilities, set like a ticket stub */}
          <div className="lg:col-span-5 flex flex-col justify-end">
            <div className="about-reveal relative bg-print border-2 border-ink p-6 md:p-8 rotate-[1.2deg] shadow-[8px_8px_0_var(--color-ink)]">
              <div className="flex justify-between items-baseline border-b-2 border-dashed border-ink/40 pb-4 mb-6 font-mono text-xs font-bold tracking-[0.2em] uppercase">
                <span>Capabilities</span>
                <span className="text-red">Admit one</span>
              </div>

              <div className="grid grid-cols-2 gap-x-6 gap-y-7">
                <div>
                  <p className="font-display uppercase text-xl mb-3">Motion & video</p>
                  <ul className="space-y-1.5 font-mono text-sm text-ink-soft">
                    <li>Video editing</li>
                    <li>Motion graphics</li>
                    <li>YouTube editing</li>
                    <li>AI video</li>
                  </ul>
                </div>
                <div>
                  <p className="font-display uppercase text-xl mb-3">Design</p>
                  <ul className="space-y-1.5 font-mono text-sm text-ink-soft">
                    <li>Brand identity</li>
                    <li>Social media</li>
                    <li>Posters</li>
                    <li>Print & merch</li>
                  </ul>
                </div>
                <div className="col-span-2">
                  <p className="font-display uppercase text-xl mb-3">Extra skills</p>
                  <p className="font-mono text-sm text-ink-soft">
                    <a href="#extra-skills" className="inline-block py-2 -my-2 underline decoration-red decoration-2 underline-offset-4 hover:text-red">Photography</a>
                    {" · Storyboarding · Creative direction"}
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t-2 border-dashed border-ink/40 flex items-center justify-between gap-4">
                <div className="font-mono text-xs uppercase tracking-wider">
                  <span className="block text-ink-soft">Status</span>
                  <span className="font-bold">Booking new projects</span>
                </div>
                <span className="font-display uppercase text-lg md:text-xl text-red border-[3px] border-red px-3 py-1 -rotate-6 leading-none">
                  Open
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
