"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { posterUrl } from "../../lib/media";
import SiteHeader from "../SiteHeader";

const short = (t) => t.split(" — ")[0];
// Two projects can share a client name; add the detail to tell them apart.
const listName = (p, all) => {
  const name = short(p.title);
  const dup = all.filter((x) => short(x.title) === name).length > 1;
  const detail = p.title.split(" — ")[1];
  return dup && detail ? (
    <>
      {name} <span className="align-middle text-[0.4em] tracking-normal text-mute">{detail.toLowerCase()}</span>
    </>
  ) : (
    name
  );
};
const kind = (p) => p.kind ?? (p.category === "VIDEO" ? "film & motion" : "brand & design");

export default function Spiral({ projects, list = projects }) {
  const router = useRouter();
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const [view, setView] = useState("spiral");
  const [active, setActive] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [listHover, setListHover] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    let api = null;
    import("./SpiralScene").then(({ createSpiral }) => {
      if (!alive || !canvasRef.current) return;
      api = createSpiral(canvasRef.current, projects, {
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onActive: (p) => setActive(p),
        onHover: (p) => setHovered(p),
        onOpen: (p) => router.push(`/work/${p.slug}`),
      });
      sceneRef.current = api;
      const from = new URLSearchParams(window.location.search).get("p");
      if (from) api.goTo(from, true);
      setReady(true);
    });
    return () => {
      alive = false;
      api?.destroy();
      sceneRef.current = null;
    };
  }, [projects, router]);

  useEffect(() => {
    sceneRef.current?.setVisible(view === "spiral");
  }, [view, ready]);

  const shown = hovered || active;

  return (
    <div className="spiral-root fixed inset-0 overflow-hidden bg-bg text-fg">
      <div aria-hidden className="spiral-grid pointer-events-none absolute inset-0" />

      <canvas
        ref={canvasRef}
        aria-label="Projects arranged on a spiral. Scroll or drag to browse, click to open."
        className={`absolute inset-0 h-full w-full touch-none transition-[opacity,filter] duration-700 ease-[var(--ease-expo)] ${
          view === "spiral" ? "opacity-100" : "pointer-events-none opacity-0 blur-md"
        } ${ready ? "" : "opacity-0"}`}
      />

      <div aria-hidden className={`spiral-fade pointer-events-none absolute inset-0 transition-opacity duration-500 ${view === "spiral" ? "opacity-100" : "opacity-0"}`} />

      <SiteHeader
        fixed={false}
        center={
          <nav aria-label="View" className="flex items-center gap-3 text-[15px]">
            <button type="button" onClick={() => setView("spiral")} aria-pressed={view === "spiral"} className={view === "spiral" ? "text-fg" : "text-mute hover:text-fg"}>
              spiral
            </button>
            <span aria-hidden className="h-1 w-1 rounded-full bg-fg" />
            <button type="button" onClick={() => setView("list")} aria-pressed={view === "list"} className={view === "list" ? "text-fg" : "text-mute hover:text-fg"}>
              list
            </button>
          </nav>
        }
      />

      {/* intro line */}
      <p className="pointer-events-none absolute left-5 top-[4.6rem] z-20 max-w-[16rem] text-[15px] leading-snug text-mute md:left-7 md:top-[5.4rem]">
        <span className="font-medium tracking-[0.02em] text-fg">VISHAL KUMAR</span>
        <br />
        designer & video editor, india
      </p>

      {/* active / hovered project */}
      {view === "spiral" && shown && (
        <button
          key={shown.id ?? shown.slug}
          type="button"
          onClick={() => router.push(`/work/${shown.slug}`)}
          className="label-in absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 rounded-2xl bg-fg py-1.5 pl-1.5 pr-4 text-left text-bg md:bottom-8"
        >
          <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterUrl(shown.src, 640)} alt="" className="h-full w-full object-cover" />
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-medium">{short(shown.title)}</span>
            <span className="block text-xs opacity-55">{kind(shown)}</span>
          </span>
        </button>
      )}

      {/* list view */}
      <div
        className={`absolute inset-0 z-10 overflow-y-auto transition-opacity duration-500 ${
          view === "list" ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {listHover?.src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={listHover.slug}
            src={posterUrl(listHover.src, 1200)}
            alt=""
            className="list-bg pointer-events-none fixed left-1/2 top-1/2 w-[min(46vw,40rem)] -translate-x-1/2 -translate-y-1/2 rounded-3xl object-cover"
          />
        )}
        <ul className="relative flex min-h-full flex-col items-center justify-center gap-1 px-5 py-32 text-center">
          {list.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/work/${p.slug}`}
                onPointerEnter={() => setListHover(p)}
                onPointerLeave={() => setListHover(null)}
                className={`block text-[clamp(2rem,5.2vw,4.4rem)] font-medium leading-[1.08] tracking-[-0.035em] transition-opacity duration-300 ${
                  listHover && listHover.slug !== p.slug ? "opacity-25" : "opacity-100"
                }`}
              >
                {listName(p, list)}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <p className="pointer-events-none absolute bottom-8 right-7 z-20 hidden text-right text-xs leading-relaxed text-mute md:block">
        scroll or drag to browse
        <br />
        click a card to open
      </p>

    </div>
  );
}
