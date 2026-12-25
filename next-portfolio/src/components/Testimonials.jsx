import { LOCAL_TESTIMONIALS } from "../content/testimonials";

// Quotes from content/testimonials.js first, then any published in Studio.
export default function Testimonials({ testimonials: published = [] }) {
  const testimonials = [...LOCAL_TESTIMONIALS, ...published];
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="px-5 md:px-10 py-24 md:py-40">
      <div className="flex items-end justify-between border-t border-line pt-5 mb-12 md:mb-20 text-[13px] md:text-sm">
        <p className="font-medium">Kind words</p>
        <p className="text-mute tabular-nums">({testimonials.length})</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-16">
        {testimonials.map((t) => (
          <figure key={t._id}>
            <blockquote className="text-2xl md:text-3xl leading-[1.2] tracking-[-0.025em] font-medium">
              &ldquo;{t.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-6 text-sm">
              <span className="block">{t.name}</span>
              {t.role && <span className="block text-mute">{t.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
