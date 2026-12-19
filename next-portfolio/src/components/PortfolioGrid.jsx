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

gsap.registerPlugin(ScrollTrigger);

const TABS = [
  { value: "ALL", label: "All" },
  { value: "DESIGN", label: "Design" },
  { value: "VIDEO", label: "Motion & Video" },
];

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
        y: 60,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power4.out",
        scrollTrigger: { trigger: containerRef.current, start: "top 80%" },
      });
    }
  }, { dependencies: [activeTab, showAll], scope: containerRef });

  return (
    <section ref={containerRef} id="work" className="bg-white text-black py-20 md:py-32 px-6 md:px-12 relative z-20 border-t border-zinc-200 scroll-mt-16">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-16 gap-6 md:gap-8">
          <div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase">SELECTED WORK</h2>
            <p className="text-zinc-500 mt-4 text-lg font-medium">Brand design, social content, motion and video.</p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-0 -my-2.5 md:my-0 text-sm font-bold tracking-wide text-zinc-400">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                aria-pressed={activeTab === tab.value}
                className={`transition-colors py-2.5 md:py-1 ${activeTab === tab.value ? "text-black border-b border-black" : "hover:text-black"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="w-full text-center py-32 text-xs font-bold tracking-[0.2em] uppercase text-zinc-400">
            No projects here yet.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 md:gap-6 space-y-4 md:space-y-6">
            {filteredProjects.map((item) => (
              <Link
                href={`/work/${item.slug}`}
                key={item._id}
                className="portfolio-item group block break-inside-avoid"
              >
                <div className="w-full bg-zinc-100 overflow-hidden relative rounded-2xl">

                  {item.category === "VIDEO" && (item.previewUrl || item.videoUrl) ? (
                    <LazyVideo
                      src={item.previewUrl || item.videoUrl}
                      poster={posterUrl(item.src)}
                      className="w-full h-auto object-cover transform group-hover:scale-[1.03] transition-transform duration-700 ease-out"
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
                      className="w-full h-auto transform group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    />
                  ) : (
                    <div className="aspect-square" />
                  )}

                  {/* Touch screens have no hover, so titles stay visible there. */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-fine:from-black/95 pointer-fine:via-black/40 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="absolute bottom-0 left-0 w-full p-5 md:p-8 pointer-fine:translate-y-4 pointer-fine:opacity-0 pointer-fine:group-hover:translate-y-0 pointer-fine:group-hover:opacity-100 transition-all duration-500 flex flex-col justify-end">
                    <h3 className="text-lg md:text-xl font-bold tracking-tight uppercase text-white mb-1.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase text-zinc-400">
                      {item.category === "VIDEO" ? "MOTION & VIDEO" : item.category} {item.tagline && `// ${item.tagline}`}
                    </p>
                  </div>

                </div>
              </Link>
            ))}
          </div>
        )}

        {activeTab === "ALL" && featuredCount > 0 && featuredCount < projects.length && (
          <div className="mt-10 md:mt-16 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="w-full sm:w-auto border border-black text-black text-xs font-bold tracking-widest uppercase px-8 py-4 hover:bg-black hover:text-white transition-colors"
            >
              {showAll ? "Show featured only" : `View all ${projects.length} projects`}
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
