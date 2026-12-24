"use client";

import { useEffect, useRef } from "react";
import { posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";

// Four columns of work, two on each side, each wrapped round a big drum that
// turns slowly and speeds up a little while you scroll.
const GAP = 3;
const COLS = [
  { side: "left", outer: true, dir: 1 },
  { side: "left", outer: false, dir: -1 },
  { side: "right", outer: false, dir: 1 },
  { side: "right", outer: true, dir: -1 },
];

export default function Reels({ reels }) {
  const root = useRef(null);

  useEffect(() => {
    const el = root.current;
    const cols = [...el.querySelectorAll(".reel")].map((node, i) => ({ node, tiles: [...node.children], ...COLS[i], pos: 0 }));
    const still = prefersReducedMotion();
    let R = 900;

    const measure = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      const phone = W < 768;
      R = H * 1.05;
      const inner = phone ? W * 0.105 : Math.max(96, W * 0.085);
      const outer = phone ? W * 0.12 : Math.max(120, W * 0.115);
      cols.forEach((c) => {
        const width = c.outer ? outer : inner;
        c.tw = width;
        c.th = c.outer ? width * 1.12 : width * 0.8;
        c.loop = c.tiles.length * (c.th + GAP);
        // Outer columns run off the edge of the page.
        const x = c.outer ? -outer * 0.3 : outer * 0.7 + GAP;
        c.node.style[c.side] = `${x + (c.side === "right" ? width : 0)}px`;
        c.tiles.forEach((t) => {
          t.style.width = `${c.tw}px`;
          t.style.height = `${c.th}px`;
        });
      });
    };

    const place = () => {
      cols.forEach((c) => {
        c.tiles.forEach((t, i) => {
          let y = (i * (c.th + GAP) + c.pos) % c.loop;
          if (y < 0) y += c.loop;
          y -= c.loop / 2;
          const a = y / R;
          const seen = Math.abs(a) < 1.2;
          t.style.visibility = seen ? "" : "hidden";
          if (seen) t.style.transform = `translate3d(0, ${Math.sin(a) * R - c.th / 2}px, ${(Math.cos(a) - 1) * R}px) rotateX(${-a}rad)`;
        });
      });
    };

    measure();
    place();
    let raf = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let push = 0;
    let hidden = false;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const y = window.scrollY;
      push += ((y - lastY) * 0.35 - push) * 0.12;
      lastY = y;
      // Out of view: take the pictures off the graphics card.
      const away = y > window.innerHeight * 1.1;
      if (away !== hidden) {
        hidden = away;
        cols.forEach((c) => (c.node.style.display = away ? "none" : ""));
      }
      if (away) return;
      cols.forEach((c) => (c.pos += c.dir * (26 * dt + push)));
      place();
    };
    if (!still) raf = requestAnimationFrame(tick);
    const onResize = () => {
      measure();
      place();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="reels pointer-events-none absolute inset-0">
      {reels.map((list, c) => (
        <div key={c} className="reel">
          {/* The list three times, so a tall screen never runs out. */}
          {[...list, ...list, ...list].map((src, i) => (
            <div key={i} style={{ visibility: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={posterUrl(src, 256)} alt="" decoding="async" className="h-full w-full object-cover" />
            </div>
          ))}
        </div>
      ))}
      <div className="reel-edge reel-edge-l" />
      <div className="reel-edge reel-edge-r" />
      <div className="reel-foot" />
    </div>
  );
}
