"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINK = "relative py-2 after:absolute after:left-0 after:bottom-1 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-500 after:ease-[var(--ease-expo)] hover:after:origin-left hover:after:scale-x-100";

// Sits over everything in difference mode, so it reads on video and on dark.
export default function Navbar() {
  const pathname = usePathname();
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date());
    const first = setTimeout(() => setTime(fmt()), 0);
    const id = setInterval(() => setTime(fmt()), 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (pathname?.startsWith("/studio")) return null;

  return (
    <nav className="fixed inset-x-0 top-0 z-50 mix-blend-difference text-fg">
      <div className="px-5 md:px-10 py-5 grid grid-cols-2 md:grid-cols-4 items-center text-[13px] md:text-sm font-medium">
        <Link href="/" className="py-2 w-fit">Vishal Kumar</Link>
        <p className="hidden md:block">Designer &amp; video editor</p>
        <p className="hidden md:flex items-center gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-fg opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-fg" />
          </span>
          Available · India {time && `${time} IST`}
        </p>
        <div className="flex justify-end gap-5 md:gap-7">
          <Link href="/#work" className={LINK}>Work</Link>
          <Link href="/#about" className={LINK}>About</Link>
          <Link href="/#contact" className={LINK}>Contact</Link>
        </div>
      </div>
    </nav>
  );
}
