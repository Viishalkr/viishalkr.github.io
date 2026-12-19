// Renders nothing until at least one testimonial is published in Studio.
// Each quote is pinned like a note on the wall.
const TILTS = [-1.6, 1.2, -0.7, 1.8, -1.1, 0.6];

export default function Testimonials({ testimonials = [] }) {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="bg-paper-deep text-ink py-24 md:py-32 px-6 md:px-12 relative z-20">
      <div className="max-w-7xl mx-auto">
        <p className="font-mono text-xs md:text-sm font-bold tracking-[0.25em] uppercase text-red mb-5">Kind words</p>
        <h2 className="font-display uppercase text-5xl md:text-7xl leading-[0.95] mb-14">What clients say</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {testimonials.map((t, i) => (
            <figure
              key={t._id}
              style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
              className="relative bg-print p-8 pt-10 flex flex-col justify-between gap-8 shadow-[0_14px_30px_-14px_oklch(0.2_0.012_55/0.55)]"
            >
              <span className="tape -top-3 left-1/2 -translate-x-1/2 rotate-2" aria-hidden="true" />
              <blockquote className="text-lg md:text-xl leading-relaxed">
                <span className="font-display text-5xl leading-none text-red block -mb-2" aria-hidden="true">“</span>
                {t.quote}
              </blockquote>
              <figcaption className="font-mono text-xs font-bold tracking-widest uppercase">
                <span className="block">{t.name}</span>
                {t.role && <span className="block text-ink-soft mt-1">{t.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
