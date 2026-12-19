"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import SanityImage from "./SanityImage";
import LazyVideo from "./LazyVideo";
import { prefersReducedMotion } from "../lib/motion";
import { posterUrl } from "../lib/media";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import TornEdge from "./TornEdge";

gsap.registerPlugin(ScrollTrigger);

const TABS = [
  { value: "ALL", label: "All" },
  { value: "DESIGN", label: "Design" },
  { value: "VIDEO", label: "Motion & Video" },
];

// Each print hangs at its own slight angle and straightens on hover.
const TILTS = [-2.2, 1.6, -0.9, 2.4, -1.7, 0.8, -2.6, 1.2, -0.6, 2];

// Photography projects are shown in the Extra Skills section instead.
export default function PortfolioGrid({ projects: allProjects = [] }) {
  const projects = allProjects.filter((p) => p.category !== "PHOTOGRAPHY");
  const [activeTab, setActiveTab] = useState("ALL");
  const [showAll, setShowAll] = useState(false);
  const containerRef = useRef(null);

  // With featured projects marked in Studio, "All" opens on just those and
  // the rest sit behind "View all". Category tabs always show everything.
  const featuredCount = projects.filter((p) => p.featured).length;
  const curating = activeTab === "ALL" && featuredCount > 0 && !showAll;

  const filteredProjects = projects.filter((item) => {
    if (activeTab !== "ALL") return item.category === activeTab;
    return curating ? item.featured : true;
  });

  useGSAP(() => {
    if (filteredProjects.length > 0 && !prefersReducedMotion()) {
      gsap.from(".portfolio-item", {
        y: 50,
        opacity: 0,
        stagger: 0.08,
        duration: 0.9,
        ease: "expo.out",
        scrollTrigger: { trigger: containerRef.current, start: "top 80%" },
      });
    }
  }, { dependencies: [activeTab, showAll], scope: containerRef });

  return (
    <section ref={containerRef} id="work" className="relative bg-paper-deep text-ink pt-20 md:pt-28 pb-24 md:pb-36 px-6 md:px-12 z-20 scroll-mt-16">
      <TornEdge className="text-paper-deep" />
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 md:mb-20 gap-8">
          <div className="relative">
            <p className="font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-4">№ 01 / The wall</p>
            <h2 className="font-display uppercase text-6xl md:text-8xl leading-[0.9]">
              <span className="title-box bg-ink text-paper-deep">Selected</span>{" "}
              <span className="title-box bg-red text-print rotate-1 inline-block">work</span>
            </h2>
            <p className="mt-6 text-ink-soft text-base md:text-lg max-w-md">Posters, brand launches, explainers and films. Click any print to see how it was made.</p>
          </div>

          <div className="flex flex-wrap gap-2 font-mono text-xs md:text-sm font-bold tracking-widest uppercase">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                aria-pressed={activeTab === tab.value}
                className={`px-4 py-2.5 border-2 border-ink transition-colors ${activeTab === tab.value ? "bg-ink text-paper-deep" : "hover:bg-ink/10"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="w-full text-center py-32 font-mono text-sm tracking-[0.2em] uppercase text-ink-soft">
            No projects here yet.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 md:gap-10">
            {filteredProjects.map((item, i) => (
              <Link
                href={`/work/${item.slug}`}
                key={item._id}
                style={{ "--tilt": `${TILTS[i % TILTS.length]}deg` }}
                className="portfolio-item group relative block break-inside-avoid mb-10 md:mb-14 pt-3 outline-none"
              >
                <div className="relative bg-print p-2.5 md:p-3 shadow-[0_14px_30px_-14px_oklch(0.2_0.012_55/0.55)] rotate-[var(--tilt)] transition-[transform,box-shadow] duration-500 ease-[var(--ease-expo)] group-hover:rotate-0 group-hover:-translate-y-1.5 group-hover:shadow-[0_26px_44px_-16px_oklch(0.2_0.012_55/0.6)] group-focus-visible:rotate-0 group-focus-visible:ring-4 group-focus-visible:ring-red">
                  <span className={`tape -top-3.5 ${i % 2 ? "left-6 -rotate-6" : "right-6 rotate-6"}`} aria-hidden="true" />

                  <div className="relative overflow-hidden bg-paper-deep">
                    {item.category === "VIDEO" && (item.previewUrl || item.videoUrl) ? (
                      <LazyVideo
                        src={item.previewUrl || item.videoUrl}
                        poster={posterUrl(item.src)}
                        className="w-full h-auto object-cover"
                      />
                    ) : item.src ? (
                      <SanityImage
                        src={item.src}
                        alt={item.title}
                        width={item.width || 1200}
                        height={item.height || 1200}
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        placeholder={item.lqip ? "blur" : "empty"}
                        blurDataURL={item.lqip || undefined}
                        className="w-full h-auto"
                      />
                    ) : (
                      <div className="aspect-square" />
                    )}
                  </div>

                  <div className="pt-3 pb-1 px-1">
                    <p className="font-mono text-[10px] md:text-[11px] font-bold tracking-[0.2em] uppercase text-red">
                      {item.category === "VIDEO" ? "Motion & video" : "Design"}
                    </p>
                    <h3 className="font-display uppercase text-xl md:text-2xl leading-[1.05] mt-1 group-hover:text-red transition-colors">
                      {item.title}
                    </h3>
                    {item.tagline && (
                      <p className="font-mono text-[11px] md:text-xs text-ink-soft mt-1.5 leading-snug">{item.tagline}</p>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {activeTab === "ALL" && featuredCount > 0 && featuredCount < projects.length && (
          <div className="mt-4 md:mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="print-shadow-ink w-full sm:w-auto bg-paper text-ink border-2 border-ink font-mono text-sm font-bold tracking-widest uppercase px-8 py-4 transition-transform duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none"
            >
              {showAll ? "Show featured only" : `View all ${projects.length} projects`}
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
