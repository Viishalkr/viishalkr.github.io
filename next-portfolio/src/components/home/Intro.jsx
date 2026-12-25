"use client";

import { useEffect, useRef } from "react";

// Words marked by hand: a highlighter, a circle or an underline that draws
// itself when the line scrolls into view.
function Pen({ kind, color, wait = 0.2, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("on");
        io.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  const shape = {
    mark: { d: "M-3 10.500 C30 9.500 70 11.500 103 10", box: "inset-0 h-full w-full", width: "0.92em" },
    circle: { d: "M60 1.5 C22 -1 1 4 1.5 10.5 C2 18 34 19.5 62 18.6 C90 17.6 99.5 13 98.5 8 C97 1.5 66 0 38 2.2", box: "-inset-x-[0.3em] -inset-y-[0.1em] h-[calc(100%+0.2em)] w-[calc(100%+0.6em)]", width: "2.5px" },
    line: { d: "M1 10 C26 5 48 14 72 8 S96 9 99 7", box: "inset-x-0 -bottom-[0.16em] h-[0.3em] w-full", width: "3px" },
  }[kind];
  return (
    <span ref={ref} className={`pen pen-${kind}`} style={{ "--wait": `${wait}s` }}>
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden className={shape.box}>
        <path d={shape.d} stroke={color} vectorEffect={kind === "mark" ? undefined : "non-scaling-stroke"} style={{ strokeWidth: kind === "mark" ? 14 : shape.width, strokeLinecap: kind === "mark" ? "butt" : "round" }} />
      </svg>
      <span>{children}</span>
    </span>
  );
}

const ICONS = [
  ["Instagram", "https://www.instagram.com/viishal.kr", "#d6336c", <g key="i" fill="none" stroke="#fff" strokeWidth="1.8"><rect x="4" y="4" width="16" height="16" rx="5" /><circle cx="12" cy="12" r="3.7" /><circle cx="16.6" cy="7.4" r=".6" fill="#fff" /></g>],
  ["Behance", "https://www.behance.net/vishalkumar240", "#1b5cff", <text key="b" x="12" y="16.4" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#fff">Bē</text>],
  ["LinkedIn", "https://www.linkedin.com/in/vishal-kumar-3a81271a1", "#0a66c2", <text key="l" x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">in</text>],
];

export default function Intro({ whatsapp, email }) {
  const icons = [
    ...ICONS,
    ["WhatsApp", whatsapp, "#1fa855", <g key="w" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d="M4.5 19.5l1.2-4A7.7 7.7 0 1 1 8.600 18.300z" /><path d="M9.300 9.200c.2 2.700 2.600 5.200 5.400 5.500l1-1.500-1.900-1.100-.9.800c-.8-.4-1.400-1-1.800-1.800l.8-.9-1-1.900z" fill="#fff" stroke="none" /></g>],
    ["Email", `mailto:${email}`, "#24a3e8", <g key="e" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round"><rect x="3.500" y="6" width="17" height="12.500" rx="2.500" /><path d="M4.500 7.500l7.500 6 7.500-6" /></g>],
  ];
  return (
    <section id="about" className="scroll-mt-24 px-6 pb-28 pt-20 md:pb-44 md:pt-32">
      <div className="mx-auto max-w-[41rem] space-y-6 text-[clamp(1.3rem,2.05vw,1.85rem)] leading-[1.42] tracking-[-0.025em]">
        <p>
          I started behind a camera, running my college photography club, making short films and leading publicity for a <Pen kind="mark" color="#ffe45c">10,000-person festival</Pen>.
        </p>
        <p>
          Now I make <Pen kind="circle" color="#5cc3f5" wait={0.35}>brands and posters</Pen> for agencies, explainers for YouTube channels, and merch for teams. One reel I edited passed <Pen kind="circle" color="#f28bb1" wait={0.5}>3.6M views</Pen> with no paid promotion.
        </p>
        <p>
          You don&rsquo;t need two freelancers, and your poster will always match your film.{" "}
          <a href="#brief" className="text-hello"><Pen kind="line" color="#7fd6c2" wait={0.7}>Let&rsquo;s talk.</Pen></a>
        </p>
      </div>
      <ul className="mx-auto mt-14 float flex w-fit gap-2 rounded-[1.4rem] p-2.5 shadow-[0_18px_50px_oklch(0.3_0.03_280/0.1)]">
        {icons.map(([name, href, color, art]) => (
          <li key={name}>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" aria-label={name} title={name} className="block h-11 w-11 overflow-hidden rounded-xl transition-transform duration-300 ease-[var(--ease-expo)] hover:-translate-y-1.5 md:h-12 md:w-12" style={{ background: color }}>
              <svg viewBox="0 0 24 24" aria-hidden className="h-full w-full p-2">{art}</svg>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
