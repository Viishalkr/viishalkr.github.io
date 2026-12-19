"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../lib/motion";

// A small dot that follows the pointer and opens into a labelled disc over
// anything marked data-cursor="Label". Mouse and trackpad only.
export default function Cursor() {
  const dotRef = useRef(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || prefersReducedMotion()) return;
    document.documentElement.classList.add("has-cursor");

    const dot = dotRef.current;
    const x = gsap.quickTo(dot, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(dot, "y", { duration: 0.35, ease: "power3" });

    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
    };
    const over = (e) => {
      const target = e.target.closest?.("[data-cursor], a, button");
      if (!target) {
        setLabel("");
        dot.setAttribute("data-state", "");
        return;
      }
      const text = target.getAttribute("data-cursor");
      setLabel(text || "");
      dot.setAttribute("data-state", text ? "label" : "link");
    };
    const leave = () => gsap.set(dot, { opacity: 0 });
    const enter = () => gsap.set(dot, { opacity: 1 });

    window.addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      data-state=""
      className="group pointer-events-none fixed left-0 top-0 z-[100] -translate-x-1/2 -translate-y-1/2 hidden [@media(hover:hover)_and_(pointer:fine)]:block motion-reduce:!hidden"
    >
      <div className="flex items-center justify-center rounded-full bg-fg text-bg mix-blend-difference w-2.5 h-2.5 transition-[width,height] duration-500 ease-[var(--ease-expo)] group-data-[state=link]:w-10 group-data-[state=link]:h-10 group-data-[state=label]:w-24 group-data-[state=label]:h-24 group-data-[state=label]:mix-blend-normal">
        <span className="text-[13px] font-medium opacity-0 transition-opacity duration-300 group-data-[state=label]:opacity-100">
          {label}
        </span>
      </div>
    </div>
  );
}
