import SiteHeader from "../components/SiteHeader";
import Opening from "../components/home/Opening";
import Fan from "../components/home/Fan";
import Work from "../components/home/Work";
import Words from "../components/home/Words";
import Facts from "../components/home/Facts";
import Brief from "../components/home/Brief";
import Wall from "../components/home/Wall";
import { sanityFetch } from "../sanity/lib/fetch";
import { SETTINGS_QUERY, TESTIMONIALS_QUERY } from "../sanity/lib/queries";
import { getProject, getProjects, isPhotography } from "../lib/projects";
import { PORTFOLIOS, resolveSettings } from "../lib/site";
import { LOCAL_TESTIMONIALS } from "../content/testimonials";
import { CARDS, CLIENTS, CREDITS, FAN, KINDS, NUMBERS, WALL, WHOLE, WIDE } from "../content/home";

export const revalidate = 60;

async function safeFetch(query, fallback) {
  try {
    return (await sanityFetch(query)) ?? fallback;
  } catch {
    return fallback;
  }
}

const SOCIALS = [
  ...PORTFOLIOS,
  ["Instagram", "https://www.instagram.com/viishal.kr"],
  ["Behance", "https://www.behance.net/vishalkumar240"],
  ["LinkedIn", "https://www.linkedin.com/in/vishal-kumar-3a81271a1"],
  ["GitHub", "https://github.com/Viishalkr"],
];

export default async function Home() {
  const [projects, testimonials, raw] = await Promise.all([getProjects(), safeFetch(TESTIMONIALS_QUERY, []), safeFetch(SETTINGS_QUERY, null)]);
  const settings = resolveSettings(raw);
  const whatsapp = `https://wa.me/${settings.whatsappNumber}`;
  const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
  const plain = (p, kind, what) => ({ slug: p.slug, kind, name: p.title.split(" — ")[0], what, src: p.src, previewUrl: null, whole: true, wide: p.width > p.height * 1.2 });

  const listed = new Set(CARDS.map((c) => c.slug));
  const cards = [
    ...CARDS.filter((c) => c.href || (bySlug[c.slug] && (c.src || bySlug[c.slug].src))).map((c) => c.href ? { ...c, whole: c.kind !== "film", previewUrl: c.clip ?? null } : ({
      ...c,
      src: c.src ?? bySlug[c.slug].src,
      wide: c.kind === "film" ? c.slug !== "kashish" : WIDE.some((f) => c.src?.includes(f)),
      whole: c.kind !== "film" || WHOLE.includes(c.slug),
      previewUrl: (c.kind === "film" && bySlug[c.slug].previewUrl) || null,
    })),
    // Anything new that isn't listed in content/home.js still shows.
    ...projects.filter((p) => !listed.has(p.slug) && !isPhotography(p) && p.src).map((p) => (p.category === "VIDEO" ? plain(p, "film", "Film") : plain(p, "brand", "Design"))),
  ];
  const photos = projects.filter((p) => isPhotography(p) && p.src).map((p) => plain(p, "photo", "Photograph"));

  const clients = CLIENTS.filter((c) => bySlug[c.slug]);
  const full = await Promise.all(clients.map((c) => getProject(c.slug)));

  return (
    <>
      <SiteHeader home />
      <main className="relative z-10 bg-bg">
        <Opening cards={cards} portfolios={PORTFOLIOS} numbers={NUMBERS} credits={CREDITS} />
        <Fan pictures={FAN} portfolios={PORTFOLIOS} />
        <Work cards={[...cards, ...photos]} kinds={KINDS} />
        <Words quotes={[...LOCAL_TESTIMONIALS, ...testimonials]} />
        <Facts clients={clients.map((c, i) => ({ ...c, role: full[i]?.role, year: full[i]?.year }))} />
        <Brief email={settings.email} whatsappNumber={settings.whatsappNumber} />
        <footer className="mx-5 flex flex-col justify-between gap-3 border-t border-line pb-8 pt-5 text-sm text-mute md:mx-10 md:flex-row">
          <p>Designed and built by Vishal Kumar, © 2026</p>
          <nav aria-label="More work and social links" className="-my-2.5 flex flex-wrap gap-x-5">
            {SOCIALS.map(([n, href]) => <a key={n} href={href} target="_blank" rel="noreferrer" className="py-2.5 hover:text-fg">{n}</a>)}
            <a href={`mailto:${settings.email}`} className="py-2.5 hover:text-fg">Email</a>
          </nav>
        </footer>
      </main>
      <Wall pictures={WALL} whatsapp={whatsapp} />
    </>
  );
}
