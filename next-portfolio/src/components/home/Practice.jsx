import Link from "next/link";
import Image from "next/image";
import SanityImage from "../SanityImage";
import { TOOLS } from "../../content/home";

const TILT = [-5, 3, -2, 4, -3, 5];

export default function Practice({ photos, clients }) {
  return (
    <section className="px-5 pb-16 pt-28 md:pb-24 md:pt-44" aria-label="Experience">
      <div className="mx-auto max-w-[43rem]">
        {photos.length > 0 && (
          <ul className="mb-10 flex" aria-label="My photography">
            {photos.map((p, i) => (
              <li key={p.slug} className="-mr-2 flex-1 transition-transform duration-500 ease-[var(--ease-expo)] hover:z-10 hover:!rotate-0 hover:scale-125" style={{ rotate: `${TILT[i % 6]}deg` }}>
                <Link href={`/work/${p.slug}`} title={p.title} aria-label={`${p.title}, photograph`} className="relative block aspect-[4/5] overflow-hidden rounded-md border-[3px] border-white bg-line shadow-[0_8px_24px_oklch(0.3_0.03_280/0.16)] md:border-4">
                  <SanityImage src={p.src} alt="" fill sizes="130px" className="object-cover" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <h2 className="text-[clamp(1.7rem,2.900vw,2.600rem)] leading-[1.12] tracking-[-0.045em]">
          Experience, in practice. <span className="text-mute">From a college photo club to brands, channels and festivals.</span>
        </h2>
        <ul className="mt-12">
          {clients.map((c) => (
            <li key={c.name}>
              <Link href={`/work/${c.slug}`} className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-3.5 transition-colors hover:bg-bg">
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-line">
                  <Image src={c.icon} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block text-[17px] tracking-[-0.015em]">{c.name}</span>
                  <span className="block text-sm text-mute">{c.role}</span>
                </span>
                <span className="whitespace-nowrap font-mono text-xs text-mute">{c.year}</span>
                <span aria-hidden className="text-mute transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-12 text-sm text-mute">What I work with</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {TOOLS.map((t) => <li key={t} className="rounded-full bg-bg px-4 py-2 text-sm">{t}</li>)}
        </ul>
        <a href="/vishal-kumar-cv.pdf" target="_blank" rel="noreferrer" className="mt-5 inline-block py-3 text-[15px] underline decoration-line underline-offset-4 hover:decoration-fg">Download my CV ↗</a>
      </div>
    </section>
  );
}
