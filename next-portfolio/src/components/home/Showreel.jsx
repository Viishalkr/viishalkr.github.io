"use client";

import { useRef, useState } from "react";

// A quiet link in the opening. The film only downloads once it's opened.
export default function Showreel() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const show = () => {
    setOpen(true);
    dialog.current.showModal();
  };
  return (
    <>
      <button type="button" onClick={show} className="group flex items-center gap-2.5 whitespace-nowrap rounded-full px-3 py-2 text-[15px]">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-fg/25 transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-bg">
          <svg viewBox="0 0 10 10" aria-hidden className="ml-px h-2.5 w-2.5" fill="currentColor"><path d="M1.500 .8v8.400L9 5z" /></svg>
        </span>
        Watch the reel <span className="text-mute">0:33</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Showreel"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dialog.current.close()}
        className="m-auto w-[min(94vw,calc(84svh*16/9),76rem)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-night/85"
      >
        {open && <video src="/reel/showreel.mp4" autoPlay muted controls playsInline className="block aspect-video w-full rounded-xl bg-night" />}
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close the reel" className="absolute -top-14 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl leading-none text-night">×</button>
      </dialog>
    </>
  );
}
