// Public address of the site, used for share previews and the sitemap.
// Set NEXT_PUBLIC_SITE_URL if the site moves to a custom domain.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://vishalkr.vercel.app"
).replace(/\/$/, "");

// The separate portfolios, linked from the opening, the menu and the footers.
export const DESIGN_URL = "https://vishalkr-design.vercel.app";
export const BRAND_URL = "https://vishalkrbrand.vercel.app";
export const UIUX_URL = "https://vishalkruiux.vercel.app";
export const MERCH_URL = "https://vishalkrmerch.vercel.app";

export const BEHANCE_URL = "https://www.behance.net/vishalkumar240";

export const SITE_NAME = "Vishal Kumar";
export const SITE_TITLE = "Vishal Kumar, designer and video editor";
export const SITE_DESCRIPTION =
  "Brands, posters, apps, merch and films from one person. Launch carousels for agencies, YouTube explainers, and a reel that passed 3.6M views. Open for work worldwide.";

// Fallbacks used until the matching fields are filled in Site Settings.
export const DEFAULTS = {
  heroTagline:
    "I design the brand and edit the video, so you don't need two freelancers. Launch carousels and merch for agencies like Shopfloor and kashreyy, explainers for Doerte, and a reel that passed 3.6M views.",
  email: "kumarvishal1627@gmail.com",
  // The WhatsApp number from the previous version of the site.
  whatsappNumber: "916203899720",
};

// Merges Site Settings from Sanity with the defaults above.
export function resolveSettings(settings) {
  const s = settings ?? {};
  return {
    ...s,
    heroTagline: s.heroTagline || DEFAULTS.heroTagline,
    email: s.email || DEFAULTS.email,
    whatsappNumber: s.whatsappNumber || DEFAULTS.whatsappNumber,
    services: s.services ?? [],
    processSteps: s.processSteps ?? [],
    clients: s.clients ?? [],
  };
}

export const PORTFOLIOS = [
  ["Graphic design", DESIGN_URL, "Posters, T-shirts and social"],
  ["Brand design", BRAND_URL, "Logos and identities"],
  ["UI/UX design", UIUX_URL, "Apps and websites"],
  ["Merch design", MERCH_URL, "Tees, hoodies and jackets"],
];

// Budget choices in the home and contact forms, set around usual US freelance
// project rates: a poster or short edit, a logo or video, then larger work.
export const BUDGETS = ["Not sure yet", "Under $100", "$100–300", "$300–800", "$800+"];
