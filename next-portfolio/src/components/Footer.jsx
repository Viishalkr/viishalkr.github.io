import TornEdge from "./TornEdge";
const SOCIALS = [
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
    <footer className="bg-ink text-paper px-6 md:px-12 pt-10 pb-10 relative z-20">
      <TornEdge className="text-ink" />
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-8 font-mono text-xs font-bold tracking-widest uppercase text-paper/60">
        <nav aria-label="Social links" className="flex flex-wrap gap-x-6 md:gap-x-8 gap-y-1 -my-3 md:my-0">
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="py-3 md:py-0 hover:text-red transition-colors">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="text-paper/40">
          © 2026 Vishal Kumar · Printed in India
        </div>
      </div>
    </footer>
  );
}
