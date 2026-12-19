import Link from "next/link";
import SanityImage from "./SanityImage";

// Photography sits here as an extra skill, below the main design and video work.
export default function ExtraSkills({ photos = [] }) {
  if (photos.length === 0) return null;

  return (
    <section
      id="extra-skills"
      className="bg-[#F9F9F9] text-black py-20 md:py-32 px-6 md:px-12 relative z-20 border-t border-zinc-200 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-x-8 xl:gap-x-16 mb-12 md:mb-16 items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-[0.3em] uppercase text-zinc-400 mb-6">{"// EXTRA SKILLS"}</p>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase leading-[0.9]">
              Photography
            </h2>
          </div>
          <p className="lg:col-span-5 text-zinc-500 font-medium leading-relaxed">
            Where it started. I ran my college photography club, and I still shoot street, portraits and events. It&apos;s why my design and video work starts with a strong frame.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {photos.map((item) => (
            <Link
              key={item._id}
              href={`/work/${item.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-zinc-200"
            >
              {item.src && (
                <SanityImage
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 16vw, (min-width: 768px) 33vw, 50vw"
                  placeholder={item.lqip ? "blur" : "empty"}
                  blurDataURL={item.lqip || undefined}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <span className="absolute bottom-0 left-0 p-3 md:p-4 text-[10px] md:text-xs font-bold tracking-[0.15em] uppercase text-white leading-snug">
                {item.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
