"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

const PAGES = [
  ["works", "/"],
  ["about", "/about"],
  ["contact", "/contact"],
];

// Top bar shared by every page: photo on the left, a centre slot (page links
// by default, the spiral/list switch on the home page) and the menu pill.
export default function SiteHeader({ center, fixed = true }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = (
    <nav aria-label="Pages" className="flex items-center gap-3 text-[15px]">
      {PAGES.map(([label, href], i) => (
        <span key={href} className="flex items-center gap-3">
          {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full bg-fg/60" />}
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={pathname === href ? "text-fg" : "text-mute transition-colors hover:text-fg"}
          >
            {label}
          </Link>
        </span>
      ))}
    </nav>
  );

  return (
    <>
      <header className={`${fixed ? "fixed" : "absolute"} inset-x-0 top-0 z-50 flex items-center justify-between p-5 md:p-7`}>
        <Link href="/about" aria-label="About Vishal" className="relative block h-11 w-11 overflow-hidden rounded-full ring-1 ring-line md:h-12 md:w-12">
          <Image src="/assets/profile.jpg" alt="Vishal Kumar" fill sizes="48px" className="object-cover object-[50%_30%]" priority />
        </Link>

        <div className={`absolute left-1/2 -translate-x-1/2 ${center ? "" : "hidden md:block"}`}>{center ?? links}</div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-2 rounded-full bg-fg px-4 py-2.5 text-[15px] text-bg transition-transform duration-300 hover:scale-[1.04]"
        >
          {open ? "close" : "menu"} <span className="h-1.5 w-1.5 rounded-full bg-bg" />
        </button>
      </header>

      <div
        className={`${fixed ? "fixed" : "absolute"} right-5 top-[4.6rem] z-50 w-[min(20rem,calc(100vw-2.5rem))] origin-top-right rounded-3xl bg-fg p-6 text-bg transition-all duration-500 ease-[var(--ease-expo)] md:right-7 md:top-[5.4rem] ${
          open ? "scale-100 opacity-100" : "pointer-events-none invisible scale-90 opacity-0"
        }`}
      >
        <ul className="space-y-1 text-3xl font-medium tracking-tight">
          {PAGES.map(([label, href]) => (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} className={pathname === href ? "" : "opacity-50 transition-opacity hover:opacity-100"}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <a href="https://www.instagram.com/viishal.kr" target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">Instagram</a>
          <a href="https://www.behance.net/vishalkumar240" target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">Behance</a>
          <a href="https://www.linkedin.com/in/vishal-kumar-3a81271a1" target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">LinkedIn</a>
        </div>
        <p className="mt-4 text-sm opacity-60">Designer & video editor based in India. Open for freelance work worldwide.</p>
      </div>
    </>
  );
}
