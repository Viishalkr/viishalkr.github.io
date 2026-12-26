"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/motion";

// Kind words. The first one lights up word by word as you read down.
export default function Words({ quotes }) {
  const big = useRef(null);
  const [first, ...rest] = quotes;
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = big.current, words = [...el.children];
    let raf = 0;
    const light = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), H = window.innerHeight;
      if (r.bottom < -200 || r.top > H * 1.3) return;
      const lit = Math.max(0, Math.min(1, (H * 0.86 - r.top) / (H * 0.42 + r.height * 0.5))) * (words.length + 1);
      words.forEach((w, i) => { w.style.opacity = Math.max(0.2, Math.min(1, lit - i)); });
    };
    const on = () => { raf ||= requestAnimationFrame(light); };
    light();
    window.addEventListener("scroll", on, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); };
  }, []);
  return (
    <section id="testimonials" aria-labelledby="h-words" className="px-5 pb-28 pt-36 md:px-10 md:pb-48 md:pt-60">
      <div className="grid gap-8 md:grid-cols-[clamp(13rem,19vw,18rem)_1fr]">
        <div>
          <h2 id="h-words" className="text-lg">Kind words</h2>
        </div>
        <figure>
          <blockquote ref={big} className="text-[clamp(1.75rem,3.7vw,3.7rem)] font-light leading-[1.14] tracking-[-0.04em]">
            {`“${first.quote}”`.split(" ").map((w, i) => <span key={i}>{w} </span>)}
          </blockquote>
          <figcaption className="mt-7"><span className="block">{first.name}</span><span className="block text-mute">{first.role}</span></figcaption>
        </figure>
      </div>
      <div className="mt-16 grid gap-x-8 gap-y-10 border-t border-line pt-8 md:mt-24 md:grid-cols-3">
        {rest.map((q) => (
          <figure key={q._id} className="rise">
            <blockquote className="text-2xl font-light leading-[1.2] tracking-[-0.03em]">“{q.quote}”</blockquote>
            <figcaption className="mt-4 text-[15px]"><span className="block">{q.name}</span><span className="block text-mute">{q.role}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
