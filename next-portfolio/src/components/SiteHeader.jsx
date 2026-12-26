"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";
import { PORTFOLIOS } from "../lib/site";

const LINKS = [["Work", "/#work"], ["About", "/about"], ["Contact", "/contact"]];

// Links on the left, name in the middle, "Start a project" on the right. On the
// home page it goes dark over the film, and steps aside for the dark room at
// the very end.
export default function SiteHeader({ home = false }) {
  const pathname = usePathname();
  const menu = useRef(null);
  const [shown, setShown] = useState(true);
  const [film, setFilm] = useState(false);
  useEffect(() => {
    if (!home) return;
    const stage = document.querySelector(".stage");
    const check = () => {
      setShown(document.documentElement.scrollHeight - window.innerHeight - window.scrollY > window.innerHeight * 0.5);
      if (!stage) return;
      const { top, bottom } = stage.getBoundingClientRect();
      setFilm(-top > window.innerHeight * 0.8 && bottom > 44);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [home]);
  const shut = () => menu.current?.removeAttribute("open");

  return (
    <header className={`bar ${film ? "dark " : ""}text-fg fixed inset-x-0 top-0 z-50 grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3.5 text-[15px] transition-[translate,opacity,visibility] duration-700 ease-[var(--ease-expo)] md:grid-cols-[1fr_auto_1fr] md:px-10 md:py-5 ${shown ? "" : "invisible -translate-y-20 opacity-0"}`}>
      <div className="flex items-center gap-2">
        <details ref={menu} className="faq relative md:hidden">
          <summary aria-label="Menu" className="grid h-11 w-11 place-items-center rounded-full bg-fg text-bg"><svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden><path d="M3 6.500h12M3 11.500h12" /></svg></summary>
          <nav aria-label="Menu" onClick={shut} className="absolute left-0 top-14 flex w-56 flex-col rounded-2xl border border-line bg-bg-raised p-2 text-[17px] shadow-2xl">
            {[...LINKS, ...PORTFOLIOS].map(([label, href]) => <Link key={href} href={href} className="rounded-xl px-4 py-3">{label}{href.startsWith("http") && <span className="text-mute"> ↗</span>}</Link>)}
          </nav>
        </details>
        <nav aria-label="Pages" className="-ml-4 hidden md:flex">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`rounded-full px-4 py-2.5 transition-colors hover:text-fg ${pathname === href ? "text-fg" : "text-fg/80"}`}>{label}</Link>
          ))}
        </nav>
        <Link href="/" className="py-2 text-[17px] tracking-[-0.03em] md:hidden">Vishal Kumar</Link>
      </div>
      <Link href="/" className="hidden py-2 text-[1.35rem] tracking-[-0.04em] md:block">Vishal Kumar</Link>
      <div className="flex items-center justify-end gap-1.5 md:gap-3">
        <ThemeToggle />
        <Link href="/#brief" className="go whitespace-nowrap rounded-full px-4 py-3 font-medium leading-none md:px-5">Start<span className="max-md:hidden"> a project</span> <span aria-hidden>↗</span></Link>
        <Link href="/about" aria-label="About Vishal" className="relative hidden h-10 w-10 overflow-hidden rounded-full md:block">
          <Image src="/assets/profile.jpg" alt="" fill sizes="40px" className="object-cover object-[50%_30%]" />
        </Link>
      </div>
    </header>
  );
}
