"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import SanityImage from "../SanityImage";
import LazyVideo from "../LazyVideo";
import { posterUrl } from "../../lib/media";
import { prefersReducedMotion } from "../../lib/motion";

gsap.registerPlugin(ScrollTrigger);

function Label({ name, tags }) {
  return (
    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/60 to-transparent px-4 pb-4 pt-20 text-white md:px-6 md:pb-5">
      <span className="text-lg tracking-[-0.02em] md:text-2xl">{name}</span>
      <span className="flex flex-wrap justify-end gap-1.5">
        {tags.map((t) => (
          <span key={t} className="whitespace-nowrap rounded-full bg-white/90 px-2.5 py-1 text-xs text-night">{t}</span>
        ))}
      </span>
    </span>
  );
}

function Tile({ t, wide }) {
  return (
    <Link id={`w-${t.slug}`} href={`/work/${t.slug}`} className={`tile group relative block scroll-mt-24 overflow-hidden rounded-[5px] bg-bg-raised ${wide ? "aspect-[16/10] md:col-span-2 md:aspect-[16/7]" : "aspect-[16/10]"}`} style={t.ground ? { background: t.ground } : undefined}>
      <span className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.035]">
        {t.set ? (
          <span className="flex h-full items-center justify-center gap-[2.5%] px-[5%] pb-[4%]">
            {t.set.map((src) => (
              <span key={src} className="relative aspect-[4/5] flex-1 overflow-hidden rounded-md">
                <SanityImage src={src} alt="" fill sizes="(min-width: 768px) 16vw, 32vw" className="object-cover" />
              </span>
            ))}
          </span>
        ) : t.previewUrl ? (
          <LazyVideo src={t.previewUrl} poster={posterUrl(t.src, 1080)} className="h-full w-full object-cover" />
        ) : (
          <SanityImage src={t.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" style={t.at ? { objectPosition: t.at } : undefined} />
        )}
      </span>
      <Label name={t.name} tags={t.tags} />
    </Link>
  );
}

function PosterRows({ rows, className }) {
  return (
    <div className={`${className} flex-col gap-[3px]`}>
      {rows.map((row, r) => (
        <div key={r} className="flex gap-[3px]">
          {row.map((p) => (
            <Link key={p.src} href={`/work/${p.slug}`} aria-label={p.title} title={p.title} className="tile group relative block overflow-hidden rounded-[5px] bg-bg-raised" style={{ flex: `${p.ratio} 1 0`, aspectRatio: p.ratio }}>
              <SanityImage src={p.src} alt={`${p.title} poster`} fill sizes={`(min-width: 768px) ${row.length > 3 ? 28 : 42}vw, ${Math.ceil(100 / row.length)}vw`} className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.035]" />
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

// Tiles sit edge to edge. As you scroll they come up from in front of the
// page and drop into place.
export default function Work({ groups, posterRows, posterRowsPhone }) {
  const ref = useRef(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Wheel scrolling is already smoothed, so tiles follow it exactly. Touch
      // scrolling is not, so there they ease after the finger.
      const scrub = ScrollTrigger.isTouch === 1 ? 0.35 : true;
      gsap.utils.toArray(".tile").forEach((el) => {
        if (!el.offsetParent) return;
        const box = el.getBoundingClientRect();
        const off = (box.left + box.width / 2 - window.innerWidth / 2) / window.innerWidth;
        gsap.fromTo(
          el,
          { xPercent: off * 46, y: 110, z: 170, rotateX: -16, transformPerspective: 900, zIndex: 2 },
          { xPercent: 0, y: 0, z: 0, rotateX: 0, zIndex: 0, ease: "sine.out", force3D: true, scrollTrigger: { trigger: el, start: "top 112%", end: "top 38%", scrub } }
        );
      });
    },
    { scope: ref }
  );

  return (
    <section ref={ref} id="work" aria-label="Selected work" className="scroll-mt-20 space-y-[3px] overflow-x-clip">
      {groups.map((g, i) =>
        g === "posters" ? (
          <div key={i}>
            <PosterRows rows={posterRows} className="hidden md:flex" />
            <PosterRows rows={posterRowsPhone} className="flex md:hidden" />
          </div>
        ) : (
          <div key={i} className="grid gap-[3px] md:grid-cols-2">
            {g.map((t, n) => (
              <Tile key={t.slug} t={t} wide={g.length % 2 === 1 && n === g.length - 1} />
            ))}
          </div>
        )
      )}
    </section>
  );
}
