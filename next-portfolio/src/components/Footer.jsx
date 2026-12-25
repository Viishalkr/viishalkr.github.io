"use client";

import { BRAND_URL, UIUX_URL } from "../lib/site";

const SOCIALS = [
  { label: "Brand design", href: BRAND_URL },
  { label: "UI/UX design", href: UIUX_URL },
  { label: "Instagram", href: "https://www.instagram.com/viishal.kr" },
  { label: "Behance", href: "https://www.behance.net/vishalkumar240" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/vishal-kumar-3a81271a1" },
  { label: "GitHub", href: "https://github.com/Viishalkr" },
];

export default function Footer({ whatsappNumber }) {
  const links = whatsappNumber
    ? [...SOCIALS, { label: "WhatsApp", href: `https://wa.me/${whatsappNumber}` }]
    : SOCIALS;

  return (
    <footer className="px-5 md:px-10 pb-6 pt-6 text-[13px] md:text-sm">
      <div className="border-t border-line pt-5 grid grid-cols-2 md:grid-cols-4 gap-6">
        <p className="text-mute">© 2026 Vishal Kumar</p>
        <nav aria-label="More work and social links" className="md:col-span-2 -my-2.5 flex flex-wrap gap-x-6">
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="py-2.5 hover:text-mute transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="-my-2.5 py-2.5 col-span-2 md:col-span-1 md:text-right text-mute hover:text-fg transition-colors">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
