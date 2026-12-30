import Link from "next/link";
import SanityImage from "./SanityImage";
import Strip from "./Strip";

// Photography sits here as an extra skill, below the main design and video work.
export default function ExtraSkills({ photos = [] }) {
  if (photos.length === 0) return null;

  return (
    <section id="extra-skills" className="py-24 md:py-40 scroll-mt-16">
      <div className="mx-5 md:mx-10 flex items-end justify-between border-t border-line pt-5 mb-10 md:mb-16 text-[13px] md:text-sm">
        <p className="font-medium">Also: photography</p>
        <p className="text-mute hidden md:block">Street, portraits, events</p>
      </div>

      <div className="px-5 md:px-10 grid grid-cols-1 md:grid-cols-12 gap-6 mb-10 md:mb-14">
        <p className="md:col-span-6 md:col-start-7 text-mute leading-relaxed max-w-[52ch]">
          Where it started. I still shoot, and it&apos;s why my design and video work begins with a strong frame.
        </p>
      </div>

      {/* Horizontal strip; scrolls sideways on its own */}
      <Strip className="flex gap-3 md:gap-5 overflow-x-auto snap-x snap-mandatory scroll-px-5 md:scroll-px-10 px-5 md:px-10 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {photos.map((item, i) => (
          <Link
            key={item._id}
            href={`/work/${item.slug}`}
           
            className={`group shrink-0 snap-start w-[72vw] md:w-[26vw] ${i % 2 ? "md:mt-16" : ""}`}
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-bg-raised">
              {item.src && (
                <SanityImage
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(min-width: 768px) 26vw, 72vw"
                  placeholder={item.lqip ? "blur" : "empty"}
                  blurDataURL={item.lqip || undefined}
                  className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.04]"
                />
              )}
            </div>
            <p className="mt-3 text-sm flex justify-between gap-4">
              <span className="font-medium truncate">{item.title}</span>
              <span className="text-mute tabular-nums">{String(i + 1).padStart(2, "0")}</span>
            </p>
          </Link>
        ))}
      </Strip>
    </section>
  );
}
