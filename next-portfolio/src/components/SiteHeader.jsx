"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const LINKS = [
  ["Work", "/#work"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

// A small floating bar. On the home page it waits until you leave the opening.
export default function SiteHeader({ late = false }) {
  const pathname = usePathname();
  const [shown, setShown] = useState(!late);
  useEffect(() => {
    if (!late) return;
    const check = () => {
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setShown(window.scrollY > window.innerHeight * 0.7 && left > window.innerHeight * 0.5);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [late]);

  return (
    <header className={`fixed left-1/2 top-4 z-50 -translate-x-1/2 transition-[translate,opacity,visibility] duration-700 ease-[var(--ease-expo)] ${shown ? "" : "invisible -translate-y-20 opacity-0"}`}>
      <nav aria-label="Pages" className="float flex items-center gap-1 rounded-full bg-bg p-1.5 text-[15px] shadow-[0_10px_40px_oklch(0.3_0.03_280/0.16)]">
        <Link href="/" aria-label="Vishal Kumar, home" className="relative mr-1 h-10 w-10 overflow-hidden rounded-full">
          <Image src="/assets/profile.jpg" alt="" fill sizes="40px" className="object-cover object-[50%_30%]" />
        </Link>
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`rounded-full px-3.5 py-2.5 transition-colors hover:bg-bg-raised md:px-4 ${pathname === href ? "bg-bg-raised" : ""}`}>
            {label}
          </Link>
        ))}
        <ThemeToggle />
      </nav>
    </header>
  );
}
