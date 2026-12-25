"use client";

import { useEffect, useRef, useState } from "react";
import { posterUrl } from "../../lib/media";

const pic = (p, cls) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={posterUrl(`/work/${p}.jpg`, 384)} alt="" loading="lazy" className={cls} />
);

const Bubble = ({ me, children }) => (
  <p className={`w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-snug ${me ? "ml-auto rounded-br-md bg-ink text-bg" : "rounded-bl-md bg-bg"}`}>{children}</p>
);

const Sketch = ({ children }) => (
  <svg viewBox="0 0 80 100" className="w-1/3 rounded-md bg-bg" fill="none" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" aria-hidden>{children}</svg>
);

const STEPS = [
  {
    name: "Message",
    title: "You tell me what you need",
    text: "A line or two on WhatsApp or email is enough: what it is, where it will be used and when it’s due.",
    art: (
      <div className="w-full max-w-sm space-y-2.5">
        <Bubble>Hi Vishal, we need a logo and a teaser for our launch.</Bubble>
        <Bubble me>Nice. Where will people see it first, Instagram?</Bubble>
        <Bubble>Yes, then on T-shirts.</Bubble>
      </div>
    ),
  },
  {
    name: "Direction",
    title: "We agree on one idea",
    text: "I sketch a few rough routes and we pick one. For a video that means the hook, the pace and the look.",
    art: (
      <div className="flex w-full max-w-md gap-3 text-fg/60">
        <Sketch><path d="M12 18h56M12 26h38" /><circle cx="40" cy="56" r="17" /><path d="M12 86h56" /></Sketch>
        <Sketch><path d="M10 12h28v34H10zM42 12h28v34H42zM10 50h28v34H10z" /><path d="M44 58h24M44 66h18M44 74h22" /></Sketch>
        <Sketch><path d="M14 80L40 20l26 60M25 58h30" /><path d="M12 90h56" /></Sketch>
      </div>
    ),
  },
  {
    name: "Make",
    title: "I design it, or cut it",
    text: "Posters and brands in Photoshop and Illustrator, films in Premiere Pro and After Effects.",
    art: (
      <div className="w-full max-w-md rounded-xl bg-ink p-3">
        {pic("doerte-space-explainers/g2", "aspect-video w-full rounded-md object-cover")}
        <div className="relative mt-3 space-y-1.5">
          {[[["#7c6cf0", 24], ["#7c6cf0", 38], ["#7c6cf0", 30]], [["#e0a93b", 46], ["#e0a93b", 22]], [["#3fae8a", 94]]].map((row, i) => (
            <div key={i} className="flex h-4 gap-1">{row.map(([c, n], k) => <i key={k} className="rounded-[3px]" style={{ background: c, width: `${n}%` }} />)}</div>
          ))}
          <i className="absolute -inset-y-1 left-[43%] w-0.5 bg-white" />
        </div>
      </div>
    ),
  },
  {
    name: "Refine",
    title: "You react, I refine",
    text: "You see real versions, not descriptions. For Doerte I began with a style test, then refined the astronaut until the look was approved.",
    art: (
      <div className="flex w-full max-w-md gap-3">
        {["process-1", "process-2", "process-3"].map((f) => <div key={f} className="w-1/3">{pic(`doerte-space-explainers/${f}`, "aspect-[4/5] w-full rounded-md object-cover")}</div>)}
      </div>
    ),
  },
  {
    name: "Deliver",
    title: "Files that are ready to use",
    text: "Sized for where they’ll live: print files for merch, vertical cuts for reels, a master for YouTube.",
    art: (
      <ul className="w-full max-w-sm space-y-2">
        {[["Poster, print", "PDF", "#d9483b"], ["Instagram set", "PNG", "#3b7bd9"], ["Reel, vertical", "MP4", "#3fae8a"], ["YouTube master", "4K", "#7c6cf0"]].map(([n, t, c]) => (
          <li key={n} className="flex items-center justify-between rounded-xl bg-bg px-4 py-3 text-[15px]">{n}<span className="rounded-md px-2 py-0.5 font-mono text-xs text-white" style={{ background: c }}>{t}</span></li>
        ))}
      </ul>
    ),
  },
];

export default function Steps() {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setAuto((a) => (a === "off" ? a : e.isIntersecting)), { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const s = STEPS[at];
  const running = auto === true;
  return (
    <section className="px-3 py-16 md:px-6 md:py-24" aria-label="How a project goes">
      <h2 className="mx-auto max-w-[22ch] text-center text-[clamp(1.8rem,3.4vw,3.1rem)] leading-[1.1] tracking-[-0.045em]">
        5 steps <span className="text-mute">from the first message to final files</span>
      </h2>
      <div ref={ref} className="mx-auto mt-12 max-w-[74rem] md:mt-16">
        <div role="tablist" aria-label="Steps" className="flex gap-1 overflow-x-auto pb-3 [scrollbar-width:none] md:justify-center">
          {STEPS.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={i === at}
              onClick={() => { setAt(i); setAuto("off"); }}
              className={`relative shrink-0 overflow-hidden rounded-full px-4 py-2.5 text-[15px] transition-colors md:px-5 ${i === at ? "bg-line text-fg" : "text-mute hover:text-fg"}`}
            >
              {i === at && running && <i key={at} onAnimationEnd={() => setAt((at + 1) % STEPS.length)} className="tab-bar absolute inset-0 bg-[oklch(0.84_0.03_265)]" />}
              <span className="relative">{x.name}</span>
            </button>
          ))}
        </div>
        <div className="grid overflow-hidden rounded-3xl bg-bg-raised md:min-h-[27rem] md:grid-cols-[1fr_1.25fr]">
          <div key={`t${at}`} className="step-in flex flex-col justify-end gap-3 p-6 md:p-10">
            <h3 className="text-2xl tracking-[-0.03em] md:text-[1.9rem]">{s.title}</h3>
            <p className="max-w-[42ch] leading-relaxed text-mute md:min-h-[4.9em]">{s.text}</p>
          </div>
          <div className="flex min-h-[21rem] items-center justify-center bg-[oklch(0.94_0.01_262)] p-6 md:p-10">
            <div key={`a${at}`} className="step-in flex w-full justify-center">{s.art}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
