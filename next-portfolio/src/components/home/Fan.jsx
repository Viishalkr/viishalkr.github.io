"use client";

import { useEffect, useRef } from "react";
import { posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";
import { sweep } from "../../lib/sideways";

// A slow revolving door of work behind the five ways in.
export default function Fan({ pictures, portfolios }) {
  const root = useRef(null), door = useRef(null);
  useEffect(() => {
    const el = root.current, still = prefersReducedMotion();
    let raf = 0, turn = 0, last = 0, speed = 0, held = false;
    const put = () => { if (door.current) door.current.style.transform = `rotateY(${turn + window.scrollY * 0.045}deg)`; };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const ms = Math.min(50, now - last);
      if (!held) { turn += ms * 0.005 + speed * ms; speed *= 0.997 ** ms; }
      last = now;
      put();
    };
    put();
    // Swiped, dragged or pushed sideways, the door turns with the hand.
    let at = 0;
    const unpull = sweep(el, (dx, how) => {
      const now = performance.now(), d = dx * 0.14;
      turn += d;
      if (how === "drag") { held = true; speed += (d / Math.max(8, now - at) - speed) * 0.4; at = now; }
      if (still) put();
    }, () => { held = false; if (performance.now() - at > 90) speed = 0; });
    if (still) return unpull;
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(el);
    return () => { unpull(); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return (
    <section ref={root} aria-labelledby="ways" className="relative flex min-h-[100svh] items-center justify-center overflow-clip px-5 py-32 text-center">
      <div aria-hidden className="fan absolute inset-0">
        <div ref={door}>
          {pictures.map((p, i) => (
            <span key={p} className="leaf" style={{ "--i": i }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {[0, 1].map((side) => <img key={side} src={posterUrl(p, 640)} alt="" loading="lazy" decoding="async" />)}
            </span>
          ))}
        </div>
      </div>
      <div aria-hidden className="fan-veil absolute inset-0" />
      <div className="relative">
        <h2 id="ways" className="rise text-[clamp(2.4rem,5vw,5rem)] font-light leading-[1] tracking-[-0.05em]">One person,<br />five portfolios</h2>
        <p className="mx-auto mt-5 max-w-[34rem] text-balance text-lg leading-snug">You don’t need two freelancers, and your poster will always match your film. This site has the films and a bit of everything. The rest go deeper.</p>
        <ul className="mx-auto mt-14 grid max-w-[68rem] sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4">
          {portfolios.map(([name, href, what]) => (
            <li key={href}>
              <a href={href} className="group flex h-full items-start justify-between gap-3 border-t border-fg/30 py-4 text-left transition-colors hover:border-fg">
                <span className="leading-snug"><span className="block text-[17px]">{name}</span><span className="block text-sm text-mute">{what}</span></span>
                <span aria-hidden className="text-lg font-light leading-snug transition-transform duration-500 ease-[var(--ease-expo)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
