import SiteHeader from "../components/SiteHeader";
import Hero from "../components/home/Hero";
import Intro from "../components/home/Intro";
import Work from "../components/home/Work";
import Proof from "../components/home/Proof";
import Steps from "../components/home/Steps";
import Ideas from "../components/home/Ideas";
import Practice from "../components/home/Practice";
import Faq from "../components/home/Faq";
import Brief from "../components/home/Brief";
import Wall from "../components/home/Wall";
import Testimonials from "../components/Testimonials";
import { sanityFetch } from "../sanity/lib/fetch";
import { SETTINGS_QUERY, TESTIMONIALS_QUERY } from "../sanity/lib/queries";
import { getProject, getProjects, isPhotography } from "../lib/projects";
import { BRAND_URL, UIUX_URL, resolveSettings } from "../lib/site";
import { CLIENTS, POSTER_ROWS, POSTER_ROWS_PHONE, PROOF_SLUG, TILES, WALL } from "../content/home";

export const revalidate = 60;

async function safeFetch(query, fallback) {
  try {
    return (await sanityFetch(query)) ?? fallback;
  } catch {
    return fallback;
  }
}

const SOCIALS = [
  ["Brand design", BRAND_URL],
  ["UI/UX design", UIUX_URL],
  ["Instagram", "https://www.instagram.com/viishal.kr"],
  ["Behance", "https://www.behance.net/vishalkumar240"],
  ["LinkedIn", "https://www.linkedin.com/in/vishal-kumar-3a81271a1"],
  ["GitHub", "https://github.com/Viishalkr"],
];

export default async function Home() {
  const [projects, proof, testimonials, raw] = await Promise.all([
    getProjects(),
    getProject(PROOF_SLUG),
    safeFetch(TESTIMONIALS_QUERY, []),
    safeFetch(SETTINGS_QUERY, null),
  ]);
  const settings = resolveSettings(raw);
  const whatsapp = `https://wa.me/${settings.whatsappNumber}`;
  const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));

  const tile = (p, extra) => ({ slug: p.slug, name: p.title.split(" — ")[0], src: p.src, previewUrl: p.previewUrl ?? null, tags: [], ...extra });
  const groups = [[]];
  for (const t of TILES) {
    if (t === "posters") groups.push("posters", []);
    else if (bySlug[t.slug]) groups.at(-1).push(tile(bySlug[t.slug], t));
  }
  // Anything new that isn't listed in content/home.js still shows, at the end.
  const listed = new Set([PROOF_SLUG, "event-poster-design", ...TILES.map((t) => t.slug)]);
  for (const p of projects) {
    if (!listed.has(p.slug) && !isPhotography(p) && p.src) groups.at(-1).push(tile(p, { tags: [p.category === "VIDEO" ? "Video" : "Design"] }));
  }

  const clients = CLIENTS.filter((c) => bySlug[c.slug]);
  const full = await Promise.all(clients.map((c) => getProject(c.slug)));

  return (
    <>
      <SiteHeader late />
      <main className="relative z-10 -mb-7 rounded-b-[1.75rem] bg-bg">
        <Hero whatsapp={whatsapp} />
        <Intro whatsapp={whatsapp} email={settings.email} />
        <Work groups={groups} posterRows={POSTER_ROWS} posterRowsPhone={POSTER_ROWS_PHONE} />
        {proof?.gallery?.length > 0 && <Proof project={proof} />}
        <Testimonials testimonials={testimonials} />
        <Steps />
        <Ideas />
        <div className="bg-gradient-to-b from-bg via-bg-raised via-[14%] to-bg [--tw-gradient-stops:var(--color-bg),var(--color-bg-raised)_12%,var(--color-bg-raised)_88%,var(--color-bg)]">
          <Practice photos={projects.filter((p) => isPhotography(p) && p.src).slice(0, 6)} clients={clients.map((c, i) => ({ ...c, role: full[i]?.role, year: full[i]?.year }))} />
          <Faq />
        </div>
        <Brief email={settings.email} whatsappNumber={settings.whatsappNumber} />
        <footer className="mx-5 flex flex-col justify-between gap-3 border-t border-line pb-8 pt-5 text-sm text-mute md:mx-14 md:flex-row">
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
