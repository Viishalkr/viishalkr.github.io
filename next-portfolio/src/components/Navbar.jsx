"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINK = "py-3 -my-3 font-mono text-[11px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase text-ink-soft hover:text-red transition-colors";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Sanity Studio has its own chrome.
  if (pathname?.startsWith("/studio")) return null;

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-500 ${
      scrolled ? "bg-paper border-b-2 border-ink" : "bg-transparent border-b-2 border-transparent"
    }`}>
      <div className="max-w-7xl mx-auto px-5 md:px-12 py-3.5 md:py-4 flex justify-between items-center gap-4">

        <Link
          href="/"
          className="py-2 -my-2 font-display uppercase text-lg sm:text-xl tracking-wide text-ink hover:text-red transition-colors whitespace-nowrap"
        >
          Vishal Kumar
        </Link>

        <div className="flex items-center gap-3.5 sm:gap-6 md:gap-8">
          <Link href="/#work" className={LINK}>Work</Link>
          <Link href="/#about" className={LINK}>About</Link>
          <a href="/vishal-kumar-cv.pdf" target="_blank" rel="noreferrer" className={LINK}>CV</a>
          <Link
            href="/#contact"
            className="font-mono text-[11px] sm:text-xs font-bold tracking-wider sm:tracking-widest uppercase bg-red text-print px-3 sm:px-5 py-3 sm:py-2.5 whitespace-nowrap hover:bg-red-deep transition-colors"
          >
            Contact
          </Link>
        </div>

      </div>
    </nav>
  );
}
