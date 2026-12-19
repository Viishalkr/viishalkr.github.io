"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib/motion";

// The main video on a case-study page. On larger screens it autoplays muted.
// Tapping play on a phone plays it with sound.
// On phones, or with Data Saver on, it waits for a tap, so opening a page
// doesn't download a large video straight away.
export default function CaseVideo({ src, poster, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const saveData = navigator.connection?.saveData;
    const wide = window.matchMedia("(min-width: 768px)").matches;
    if (wide && !saveData && !prefersReducedMotion()) {
      video.muted = true;
      video.preload = "auto";
      video.play().catch(() => {});
    }
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      controls
      loop
      playsInline
      preload="metadata"
      className={className}
    />
  );
}
