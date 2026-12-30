"use client";

import { useEffect, useRef } from "react";

// A row that scrolls sideways by itself. Fingers and trackpads already move it;
// this adds dragging with a mouse.
export default function Strip({ className, children }) {
  const root = useRef(null);
  useEffect(() => {
    const el = root.current;
    let held = null, moved = false;
    const down = (e) => { moved = false; if (e.pointerType === "mouse" && !e.button) held = { x: e.clientX, left: el.scrollLeft }; };
    const move = (e) => {
      if (!held) return;
      const d = e.clientX - held.x;
      if (!moved && Math.abs(d) < 7) return;
      if (!moved) { moved = true; el.setPointerCapture(e.pointerId); el.style.scrollSnapType = "none"; el.classList.add("pulled"); }
      el.scrollLeft = held.left - d;
    };
    const drop = () => {
      if (!held) return;
      held = null;
      el.classList.remove("pulled");
      if (!moved) return;
      // settle on the nearest picture instead of jumping to it
      const edge = parseFloat(getComputedStyle(el).paddingLeft), most = el.scrollWidth - el.clientWidth;
      const left = [...el.children].map((c) => Math.min(most, c.offsetLeft - el.offsetLeft - edge)).reduce((a, b) => (Math.abs(b - el.scrollLeft) < Math.abs(a - el.scrollLeft) ? b : a));
      el.scrollTo({ left, behavior: "smooth" });
      setTimeout(() => { if (!held) el.style.scrollSnapType = ""; }, 600);
    };
    const click = (e) => { if (moved && e.detail) { moved = false; e.preventDefault(); e.stopPropagation(); } };
    const still = (e) => e.preventDefault();
    const all = [["pointerdown", down], ["pointermove", move], ["pointerup", drop], ["pointercancel", drop], ["click", click, true], ["dragstart", still]];
    for (const [n, f, o] of all) el.addEventListener(n, f, o);
    return () => { for (const [n, f, o] of all) el.removeEventListener(n, f, o); };
  }, []);
  return <div ref={root} data-lenis-prevent-horizontal className={`strip ${className}`}>{children}</div>;
}
