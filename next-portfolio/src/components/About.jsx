"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "../lib/motion";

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
      className="bg-white text-black py-20 md:py-32 px-6 md:px-12 relative z-20 border-t border-zinc-200 scroll-mt-16 selection:bg-black selection:text-white"
    >
      <div className="absolute inset-0 pointer-events-none flex justify-between px-6 md:px-12">
        <div className="w-[1px] h-full bg-zinc-200/60" />
        <div className="w-[1px] h-full bg-zinc-200/60" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-x-8 xl:gap-x-16">

          {/* Left — Text */}
          <div className="lg:col-span-7">
            <p className="about-reveal text-xs font-bold tracking-[0.3em] text-zinc-400 uppercase mb-8">
              {"// ABOUT"}
            </p>

            <h2 className="about-reveal text-4xl md:text-6xl font-black tracking-tighter uppercase leading-[0.9] mb-8 md:mb-12 text-black">
              I design, animate<br />and edit.
            </h2>

            <div className="about-reveal space-y-6 text-base md:text-lg text-zinc-600 font-medium leading-relaxed max-w-2xl">
              <p>
                I&apos;m a designer and video editor. I build brand identities and social launches for agencies, make motion graphics for brands, and edit long-form YouTube explainers — from the first frame to the final export.
              </p>
              <p>
                I got into this through genuine obsession — running the photography club, coordinating short films, leading creative for a 10,000-person college festival. Today I work with clients like NuVista AI, Verasana, GoSwagger, Lenzzz, Shopfloor and kashreyy, and I use AI image and video tools alongside After Effects, Premiere Pro and Photoshop.
              </p>
              <p>
                Right now I&apos;m open to commissions globally — brand identities, social content, motion design and video editing.
              </p>
            </div>
          </div>

          {/* Right — Capabilities */}
          <div className="lg:col-span-5 flex flex-col justify-end mt-12 lg:mt-0">
            <div className="about-reveal border-t border-zinc-200 pt-8 w-full">
              <p className="text-xs font-bold tracking-[0.2em] text-zinc-400 uppercase mb-6">Capabilities</p>

              <div className="grid grid-cols-2 gap-x-8 gap-y-6 text-xs font-bold tracking-widest uppercase">
                <div>
                  <p className="text-black mb-2">{"// MOTION & VIDEO"}</p>
                  <ul className="space-y-2 text-zinc-500 font-medium tracking-wide normal-case text-sm">
                    <li>Video Editing</li>
                    <li>Motion Graphics</li>
                    <li>YouTube Editing</li>
                    <li>AI Video</li>
                  </ul>
                </div>

                <div>
                  <p className="text-black mb-2">{"// DESIGN"}</p>
                  <ul className="space-y-2 text-zinc-500 font-medium tracking-wide normal-case text-sm">
                    <li>Brand Identity</li>
                    <li>Social Media Design</li>
                    <li>Print & Merch Design</li>
                    <li>Character Design</li>
                  </ul>
                </div>

                <div className="col-span-2">
                  <p className="text-black mb-2">{"// EXTRA SKILLS"}</p>
                  <ul className="space-y-2 text-zinc-500 font-medium tracking-wide normal-case text-sm">
                    <li>
                      <a href="#extra-skills" className="inline-block py-2 -my-2 underline underline-offset-4 decoration-zinc-300 hover:text-black">Photography</a>
                      {" · Storyboarding · Creative Direction"}
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-zinc-200 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="block text-zinc-400 tracking-wider uppercase mb-1">Currently</span>
                  <span className="font-bold text-black uppercase">Open for Projects</span>
                </div>
                <div>
                  <span className="block text-zinc-400 tracking-wider uppercase mb-1">Availability</span>
                  <span className="font-bold text-emerald-600 uppercase">Global Commissions</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
