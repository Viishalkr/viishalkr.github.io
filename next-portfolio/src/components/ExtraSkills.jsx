import Link from "next/link";
import SanityImage from "./SanityImage";
import TornEdge from "./TornEdge";

// Photography sits here as an extra skill, below the main design and video work.
export default function ExtraSkills({ photos = [] }) {
  if (photos.length === 0) return null;

  return (
    <section
      id="extra-skills"
      className="relative bg-ink text-paper py-24 md:py-32 px-6 md:px-12 z-20 scroll-mt-16"
    >
      <TornEdge className="text-ink" />
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-x-10 mb-12 md:mb-16 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-5">№ 03 / Extra skills</p>
            <h2 className="font-display uppercase text-5xl md:text-7xl leading-[0.95]">Photography</h2>
          </div>
          <p className="lg:col-span-5 text-paper/70 leading-relaxed max-w-[55ch]">
            Where it started. I ran my college photography club, and I still shoot street, portraits and events. It&apos;s why my design and video work starts with a strong frame.
          </p>
        </div>

        {/* Contact sheet */}
        <div className="border-y-2 border-paper/20 py-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {photos.map((item, i) => (
              <Link
                key={item._id}
                href={`/work/${item.slug}`}
                className="group block"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-paper/10 ring-1 ring-paper/20 group-hover:ring-2 group-hover:ring-red transition-shadow">
                  {item.src && (
                    <SanityImage
                      src={item.src}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                      placeholder={item.lqip ? "blur" : "empty"}
                      blurDataURL={item.lqip || undefined}
                      className="object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                    />
                  )}
                </div>
                <p className="mt-2 font-mono text-[10px] md:text-[11px] tracking-[0.15em] uppercase text-paper/60 group-hover:text-red flex gap-2">
                  <span className="text-red">{String(i + 1).padStart(2, "0")}A</span>
                  <span className="truncate">{item.title}</span>
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
