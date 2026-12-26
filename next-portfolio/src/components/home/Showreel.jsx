"use client";

import { useRef, useState } from "react";
import { filmUrl } from "../../lib/media";

// A quiet link in the opening. The film only downloads once it's opened.
export default function Showreel() {
  const dialog = useRef(null);
  const [film, setFilm] = useState("");
  const show = () => {
    setFilm(filmUrl("/reel/showreel.mp4"));
    dialog.current.showModal();
  };
  return (
    <>
      <button type="button" onClick={show} className="group -ml-1 flex items-center gap-3 whitespace-nowrap py-1.5 pl-1 pr-3 text-[15px]">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-fg/25 transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
          <svg viewBox="0 0 10 10" aria-hidden className="ml-px h-2.5 w-2.5" fill="currentColor"><path d="M1.500 .8v8.400L9 5z" /></svg>
        </span>
        Watch the reel <span className="text-mute">0:48</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Showreel"
        onClose={() => setFilm("")}
        onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
        className="reel m-auto w-[min(92vw,calc(78svh*16/9),68rem)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-night/95"
      >
        <div>{film && <video src={film} onError={() => setFilm((f) => f.replace("-hevc", ""))} autoPlay muted controls playsInline className="block aspect-video w-full bg-black" />}</div>
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close the reel" className="absolute -top-14 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-xl font-light leading-none text-white transition-colors hover:bg-white hover:text-night">×</button>
      </dialog>
    </>
  );
}
