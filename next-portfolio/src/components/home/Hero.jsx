import Image from "next/image";
import Reels from "./Reels";
import Showreel from "./Showreel";
import ThemeToggle from "../ThemeToggle";
import { REELS } from "../../content/home";

export default function Hero({ whatsapp }) {
  return (
    <section className="desk relative" aria-label="Introduction">
      <div className="desk-sheet relative h-[100svh] min-h-[560px]">
        <Reels reels={REELS} />
        <ThemeToggle className="float absolute right-4 top-4 z-20 bg-bg shadow-[0_10px_40px_oklch(0.3_0.03_280/0.16)] md:right-6 md:top-6" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-[17vw] pb-[6vh] text-center md:px-6">
          <span className="rise relative h-24 w-24 overflow-hidden rounded-full md:h-28 md:w-28">
            <Image src="/assets/profile.jpg" alt="Vishal Kumar" fill sizes="112px" preload className="object-cover object-[50%_30%]" />
          </span>
          <p className="rise mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 max-md:flex-col text-[15px] text-mute" style={{ "--i": 1 }}>
            Vishal Kumar
            <span className="flex items-center gap-2 rounded-full bg-bg-raised px-3 py-1 font-mono text-xs text-fg">
              <i className="h-2 w-2 rounded-full bg-[oklch(0.68_0.17_150)]" /> Open for work
            </span>
          </p>
          <h1 className="rise mt-5 text-[clamp(1.75rem,4.7vw,4.6rem)] font-light leading-[1.06] tracking-[-0.045em]" style={{ "--i": 2 }}>
            I design the brand
            <br />
            and edit the film
          </h1>
          <div className="rise mt-8 flex flex-col items-center gap-3 md:flex-row" style={{ "--i": 3 }}>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="whitespace-nowrap rounded-full bg-ink px-6 py-3.5 text-[15px] text-bg transition-transform duration-300 hover:scale-[1.04]">
              Message me
            </a>
            <a href="#brief" className="group whitespace-nowrap rounded-full bg-bg-raised px-6 py-3.5 text-[15px] transition-colors hover:bg-line">
              Start a project <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
            </a>
          </div>
          <div className="rise mt-4" style={{ "--i": 4 }}><Showreel /></div>
          <p className="rise mt-4 text-balance font-mono text-xs leading-relaxed text-mute" style={{ "--i": 5 }}>Graphic designer &amp; video editor in India, working worldwide</p>
        </div>
      </div>
    </section>
  );
}
