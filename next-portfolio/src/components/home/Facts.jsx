import Link from "next/link";
import Image from "next/image";
import { FAQ, TOOLS } from "../../content/home";

// Who I've worked with, and what people ask first.
export default function Facts({ clients }) {
  return (
    <section aria-label="Experience and questions" className="grid gap-20 px-5 py-24 md:grid-cols-2 md:gap-16 md:px-10 md:py-40 lg:gap-28">
      <div>
        <h2 className="rise text-[clamp(2rem,3.1vw,3.1rem)] font-light leading-[1.05] tracking-[-0.045em]">Who I’ve worked with</h2>
        <ul className="mt-8 border-t border-line">
          {clients.map((c) => (
            <li key={c.name} className="border-b border-line">
              <Link href={`/work/${c.slug}`} className="group flex items-center gap-4 py-3.5">
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-line"><Image src={c.icon} alt="" fill sizes="44px" className="object-cover" /></span>
                <span className="min-w-0 flex-1 leading-snug"><span className="block text-[17px]">{c.name}</span><span className="block text-sm text-mute">{c.role}</span></span>
                <span className="whitespace-nowrap text-sm text-mute tabular-nums">{c.year}</span>
                <span aria-hidden className="text-mute transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] leading-relaxed text-mute">I work with {TOOLS.slice(0, -1).join(", ")} and {TOOLS.at(-1).toLowerCase()}. <a href="/vishal-kumar-cv.pdf" target="_blank" rel="noreferrer" className="inline-block py-1 text-fg underline decoration-mute underline-offset-4">Download my CV</a></p>
      </div>
      <div className="faq">
        <h2 className="rise text-[clamp(2rem,3.1vw,3.1rem)] font-light leading-[1.05] tracking-[-0.045em]">Before we start</h2>
        <div className="mt-8 border-t border-line">
          {FAQ.map(([q, a], i) => (
            <details key={q} name="faq" open={i === 0} className="border-b border-line">
              <summary className="flex items-center justify-between gap-6 py-5 text-[17px]">{q}<span aria-hidden className="plus text-2xl font-light leading-none text-mute transition-transform duration-300">+</span></summary>
              <p className="max-w-[52ch] pb-6 leading-relaxed text-mute">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
