import { FAQ } from "../../content/home";

export default function Faq() {
  return (
    <section className="faq px-3 pb-32 pt-16 md:pb-48 md:pt-28" aria-label="Questions">
      <h2 className="text-center text-[clamp(1.8rem,3.4vw,3.1rem)] tracking-[-0.045em]">Before we start</h2>
      <div className="mx-auto mt-10 max-w-[47rem] space-y-2 md:mt-14">
        {FAQ.map(([q, a]) => (
          <details key={q} className="rounded-2xl bg-bg">
            <summary className="flex items-center justify-between gap-6 px-5 py-5 text-[17px] tracking-[-0.015em] md:px-7">
              {q}
              <span aria-hidden className="plus text-2xl font-light leading-none text-mute transition-transform duration-300">+</span>
            </summary>
            <p className="max-w-[62ch] px-5 pb-6 leading-relaxed text-mute md:px-7">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
