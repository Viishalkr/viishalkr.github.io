import SiteHeader from "../../components/SiteHeader";
import About from "../../components/About";
import ExtraSkills from "../../components/ExtraSkills";
import Testimonials from "../../components/Testimonials";
import Footer from "../../components/Footer";
import { sanityFetch } from "../../sanity/lib/fetch";
import { TESTIMONIALS_QUERY, SETTINGS_QUERY } from "../../sanity/lib/queries";
import { getProjects, isPhotography } from "../../lib/projects";
import { resolveSettings } from "../../lib/site";

export const revalidate = 60;
export const metadata = {
  title: "About Vishal Kumar",
  description: "Vishal Kumar is a designer and video editor from India who builds the brand and cuts the film. He also designs apps, websites and merch.",
};

async function safeFetch(query, fallback) {
  try {
    return (await sanityFetch(query)) ?? fallback;
  } catch {
    return fallback;
  }
}

export default async function AboutPage() {
  const [projects, testimonials, rawSettings] = await Promise.all([
    getProjects(),
    safeFetch(TESTIMONIALS_QUERY, []),
    safeFetch(SETTINGS_QUERY, null),
  ]);
  const settings = resolveSettings(rawSettings);

  return (
    <>
      <SiteHeader />
      <main>
        <About />
        <ExtraSkills photos={projects.filter(isPhotography)} />
        <Testimonials testimonials={testimonials} />
      </main>
      <Footer whatsappNumber={settings.whatsappNumber} />
    </>
  );
}
