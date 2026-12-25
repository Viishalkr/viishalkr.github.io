"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";

// The white page lifts and shows a dark round room hung with work. It turns
// slowly; pictures dim as they pass behind the button in the middle.
const ROWS = 7;
const COLS = 7;
const STEP = 0.3; // radians between neighbours in a row

export default function Wall({ pictures, whatsapp }) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    const tiles = [...el.querySelectorAll("[data-pic]")];
    const still = prefersReducedMotion();
    const span = COLS * STEP;
    let W, H, R, tw;
    const measure = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      R = Math.max(520, W * 0.72);
      tw = (R * STEP) / 1.7;
      el.firstChild.firstChild.style.perspective = `${R * 1.25}px`;
      tiles.forEach((t) => (t.style.width = `${tw}px`));
    };
    const place = (turn) => {
      tiles.forEach((t, i) => {
        const row = i % ROWS;
        const col = Math.floor(i / ROWS);
        let a = (col + (row % 2) * 0.5) * STEP + turn;
        a = ((((a + span / 2) % span) + span) % span) - span / 2;
        const x = Math.sin(a) * R;
        const z = (1 - Math.cos(a)) * R;
        const y = (row - (ROWS - 1) / 2) * tw * 0.97 + (col % 2 ? 1 : -1) * tw * 0.07;
        const k = (R * 1.25) / (R * 1.25 - z);
        // Keep clear of the button.
        const dx = Math.max(0, Math.abs(x * k) - tw * 0.6) / Math.min(190, W * 0.4);
        const dy = Math.max(0, Math.abs(y * k) - tw * 0.4) / 62;
        const o = Math.min(1, Math.max(0, (Math.max(dx, dy) - 0.9) * 2.2)) * Math.min(1, (span / 2 - Math.abs(a)) * 8);
        t.style.opacity = o;
        t.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${-a}rad)`;
      });
    };
    measure();
    place(0);
    let raf = 0;
    let turn = 0;
    let lean = 0;
    let want = 0;
    let shown = true;
    const room = el.firstChild.firstChild;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const near = window.scrollY + window.innerHeight * 1.4 > document.documentElement.scrollHeight - H;
      if (near !== shown) {
        shown = near;
        room.style.display = near ? "" : "none";
      }
      if (!near) return;
      turn += 0.00085;
      lean += (want - lean) * 0.05;
      place(turn + lean);
    };
    if (!still) raf = requestAnimationFrame(tick);
    const onMove = (e) => (want = (0.5 - e.clientX / window.innerWidth) * 0.22);
    const onResize = () => {
      measure();
      place(turn);
    };
    el.addEventListener("pointermove", onMove);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section ref={root} aria-label="Get in touch" className="sticky bottom-0 z-0 h-[84svh] overflow-hidden bg-night text-white">
      <div aria-hidden className="absolute inset-0">
        <div className="absolute left-1/2 top-1/2">
          {Array.from({ length: ROWS * COLS }, (_, i) => (
            <span key={i} data-pic className="absolute left-0 top-0 block overflow-hidden rounded-md" style={{ aspectRatio: "4 / 3", opacity: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterUrl(pictures[(i * 7) % pictures.length], 384)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            </span>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
        <h2 className="text-lg tracking-[-0.02em]">Let’s make yours</h2>
        <a href={whatsapp} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-full bg-white py-2 pl-2 pr-8 text-night transition-transform duration-500 ease-[var(--ease-expo)] hover:scale-[1.05]">
          <span className="relative h-14 w-14 overflow-hidden rounded-full">
            <Image src="/assets/profile.jpg" alt="" fill sizes="56px" className="object-cover object-[50%_30%]" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg tracking-[-0.02em]">Message me</span>
            <span className="block font-mono text-xs text-night/65">On WhatsApp</span>
          </span>
        </a>
      </div>
    </section>
  );
}
