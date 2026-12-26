import SiteHeader from "../../components/SiteHeader";
import Contact from "../../components/Contact";
import Footer from "../../components/Footer";
import { sanityFetch } from "../../sanity/lib/fetch";
import { SETTINGS_QUERY } from "../../sanity/lib/queries";
import { resolveSettings } from "../../lib/site";

export const revalidate = 60;
export const metadata = {
  title: "Contact Vishal Kumar",
  description: "Tell Vishal about your project: brand, posters, app or website, merch, editing or motion.",
};

export default async function ContactPage() {
  let raw = null;
  try {
    raw = await sanityFetch(SETTINGS_QUERY);
  } catch {}
  const settings = resolveSettings(raw);

  return (
    <>
      <SiteHeader />
      <main>
        <Contact
          email={settings.email}
          whatsappNumber={settings.whatsappNumber}
          calendlyUrl={settings.calendlyUrl}
          services={settings.services}
        />
      </main>
      <Footer whatsappNumber={settings.whatsappNumber} />
    </>
  );
}
