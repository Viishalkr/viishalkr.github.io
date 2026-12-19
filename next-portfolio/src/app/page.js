import Hero from "../components/Hero";
import Intro from "../components/Intro";
import PortfolioGrid from "../components/PortfolioGrid";
import ExtraSkills from "../components/ExtraSkills";
import About from "../components/About";
import Testimonials from "../components/Testimonials";
import Contact from "../components/Contact";
import Footer from "../components/Footer";
import { sanityFetch } from "../sanity/lib/fetch";
import { TESTIMONIALS_QUERY, SETTINGS_QUERY } from "../sanity/lib/queries";
import { getProjects, isPhotography } from "../lib/projects";
import { resolveSettings } from "../lib/site";

export const revalidate = 60;

async function safeFetch(query, fallback) {
  try {
    return (await sanityFetch(query)) ?? fallback;
  } catch (error) {
    console.error("Error fetching from Sanity:", error);
    return fallback;
  }
}

export default async function Home() {
  const [projects, testimonials, rawSettings] = await Promise.all([
    getProjects(),
    safeFetch(TESTIMONIALS_QUERY, []),
    safeFetch(SETTINGS_QUERY, null),
  ]);
  const settings = resolveSettings(rawSettings);

  // Clips for the hero reel, strongest first.
  const REEL_ORDER = ["my-seven-evil-exes", "doerte-space-explainers", "nuvista-new-year-film", "verasana-training-videos", "matrix-trade-explainers", "nuvista-aws-rising-star"];
  const reel = REEL_ORDER.map((slug) => projects.find((p) => p.slug === slug && p.previewUrl)).filter(Boolean);

  return (
    <div id="top">
      <Hero tagline="Designer and video editor. I build the brand and cut the film, for agencies, YouTube channels and founders." reel={reel} />
      <Intro text="One person for the look and the motion: launch carousels and merch for Shopfloor and kashreyy, space explainers for Doerte, a short film series of my own, and a reel that passed 3.6 million views." />
      <PortfolioGrid projects={projects} />
      <About />
      <ExtraSkills photos={projects.filter(isPhotography)} />
      <Testimonials testimonials={testimonials} />
      <Contact
        email={settings.email}
        whatsappNumber={settings.whatsappNumber}
        calendlyUrl={settings.calendlyUrl}
        services={settings.services}
      />
      <Footer whatsappNumber={settings.whatsappNumber} />
    </div>
  );
}
