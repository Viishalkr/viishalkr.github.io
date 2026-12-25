// What the home page shows and in which order. The projects themselves live in
// localProjects.js and Sanity; this file only says how each one is presented.

const w = (path) => `/work/${path}.jpg`;

// The big tiles, two per row. A tile shows the project's cover (or its preview
// clip). `set` shows several upright pieces side by side on a colour instead,
// so nothing gets cropped. `at` moves the crop of a cover.
export const TILES = [
  { slug: "ehsaas-tee-design", at: "50% 60%", tags: ["T-shirt"] },
  { slug: "doerte-space-explainers", tags: ["YouTube", "Editing"] },
  {
    slug: "shopfloor-agency-brand",
    tags: ["Brand", "Launch"],
    ground: "#0b2a55",
    set: ["shopfloor-agency-brand/slide-1", "shopfloor-agency-brand/slide-2", "shopfloor-agency-brand/slide-4"].map(w),
  },
  { slug: "pantheon-26-branding", tags: ["Identity", "Teaser"] },
  {
    slug: "my-seven-evil-exes",
    tags: ["Short films", "Poster"],
    ground: "#2a0508",
    set: ["my-seven-evil-exes/s100", "my-seven-evil-exes/p1", "my-seven-evil-exes/s130"].map(w),
  },
  {
    slug: "kashreyy-brand-launch",
    tags: ["Brand", "Launch"],
    ground: "#0c4a2a",
    set: ["kashreyy-brand-launch/slide-1", "kashreyy-brand-launch/slide-3", "kashreyy-brand-launch/slide-4"].map(w),
  },
  "posters",
  { slug: "verasana-training-videos", tags: ["Training films"] },
  { slug: "nuvista-new-year-film", tags: ["Brand film"] },
  { slug: "nuvista-aws-rising-star", tags: ["Motion"] },
  { slug: "matrix-trade-explainers", tags: ["Titles"] },
  { slug: "bitotsav-25", tags: ["Event film"] },
  { slug: "warevolt-logo-animation", tags: ["Logo animation"] },
];

// Shown in its own section with the view count, so not repeated as a tile.
export const PROOF_SLUG = "kashish";

const poster = (file, width, height, title, slug = "event-poster-design") => ({ src: `/work/${slug}/${file}.jpg`, ratio: width / height, title, slug });
const P = "pantheon-26-branding";
const POSTERS = {
  auditions: poster("cover", 4, 5, "Dramanite Auditions"),
  teaser: poster("dramanite-teaser", 4, 5, "Dramanite ’25 teaser"),
  fables: poster("fables", 1, 1, "Fables in Focus"),
  flex: poster("dramanite-flex", 4, 3, "Dramanite ’25"),
  quiz: poster("quiz", 4, 5, "Pantheon Quiz", P),
  utkrisht: poster("utkrisht", 1600, 1066, "Utkrisht"),
  boarding: poster("ehsaas-auditions", 4, 5, "Ehsaas Auditions"),
  soon: poster("dramanite-coming-soon", 4, 5, "Dramanite ’25 coming soon"),
  eid: poster("eid", 4, 5, "Eid-e-Milad"),
};
const rows = (list) => list.map((r) => r.split(" ").map((k) => POSTERS[k]));
// Posters are never cropped: each row is as tall as its posters allow.
export const POSTER_ROWS = rows(["auditions teaser fables boarding soon", "flex quiz utkrisht eid"]);
export const POSTER_ROWS_PHONE = rows(["auditions teaser", "fables boarding", "flex", "quiz soon eid", "utkrisht"]);

// The bending columns beside the opening: outer left, inner left, inner right, outer right.
export const REELS = [
  ["ehsaas-tee-design/tee", "doerte-space-explainers/cover", "kashreyy-brand-launch/slide-1", "my-seven-evil-exes/s130", "pantheon-26-branding/merch", "nuvista-new-year-film/cover", "shopfloor-agency-brand/slide-4"],
  ["pantheon-26-branding/logo-purple", "event-poster-design/dramanite-flex", "shopfloor-agency-brand/slide-2", "event-poster-design/eid", "verasana-training-videos/f8", "kashreyy-brand-launch/slide-4", "event-poster-design/fables", "doerte-space-explainers/g3", "matrix-trade-explainers/cover"],
  ["event-poster-design/dramanite-teaser", "event-poster-design/ehsaas-auditions", "nuvista-aws-rising-star/cover", "my-seven-evil-exes/p1", "doerte-space-explainers/g4", "event-poster-design/utkrisht", "kashreyy-brand-launch/profile", "pantheon-26-branding/quiz", "kashish/s2"],
  ["my-seven-evil-exes/s30", "shopfloor-agency-brand/slide-1", "doerte-space-explainers/g2", "event-poster-design/cover", "pantheon-26-branding/letterhead", "event-poster-design/dramanite-coming-soon", "nuvista-new-year-film/g5"],
].map((r) => r.map(w));

// The dark room at the end of the page.
export const WALL = [
  "ehsaas-tee-design/tee", "doerte-space-explainers/cover", "event-poster-design/dramanite-flex", "shopfloor-agency-brand/slide-1", "event-poster-design/dramanite-teaser", "verasana-training-videos/f8", "pantheon-26-branding/logo-purple", "shopfloor-agency-brand/slide-2",
  "my-seven-evil-exes/p1", "kashreyy-brand-launch/slide-1", "doerte-space-explainers/g3", "event-poster-design/fables", "nuvista-new-year-film/g5", "event-poster-design/ehsaas-auditions", "kashish/s2", "event-poster-design/eid",
  "matrix-trade-explainers/cover", "event-poster-design/cover", "doerte-space-explainers/g1", "nuvista-aws-rising-star/cover", "my-seven-evil-exes/s30", "pantheon-26-branding/quiz", "shopfloor-agency-brand/logo", "event-poster-design/utkrisht",
].map(w);

// Who I've worked with. The role and year come from the project.
export const CLIENTS = [
  ["NuVista AI", "nuvista-new-year-film", "nuvista-new-year-film/cover"],
  ["Doerte", "doerte-space-explainers", "doerte-space-explainers/g3"],
  ["Verasana", "verasana-training-videos", "verasana-training-videos/f8"],
  ["Shopfloor", "shopfloor-agency-brand", "shopfloor-agency-brand/logo"],
  ["kashreyy", "kashreyy-brand-launch", "kashreyy-brand-launch/profile"],
  ["Matrix Trade Institute", "matrix-trade-explainers", "matrix-trade-explainers/cover"],
  ["Pantheon, BIT Mesra", "pantheon-26-branding", "pantheon-26-branding/logo-purple"],
  ["Ehsaas Dramatics Society", "event-poster-design", "event-poster-design/dramanite-teaser"],
].map(([name, slug, icon]) => ({ name, slug, icon: w(icon) }));

export const TOOLS = ["Premiere Pro", "After Effects", "Photoshop", "Illustrator", "AI image generation", "AI video generation", "Colour grading", "Sound design"];

export const FAQ = [
  ["What can you make for me?", "Logos and brand kits, Instagram launches, posters, T-shirts and merch on the design side. YouTube explainers, reels, brand films, logo animation and title design on the video side."],
  ["Can one person really do both?", "Yes, and that’s the point. For Pantheon ’26 I drew the logo, designed the posters and merch, and animated the teaser, so everything looks like it came from the same place."],
  ["Do you work with clients outside India?", "Yes. I take commissions worldwide, and everything can happen over messages and shared files."],
  ["What should I send you first?", "One or two lines on what you need, where it will be used and when you need it. A logo, a script or a few references help, but they’re not required."],
  ["How much does it cost?", "It depends on the piece. Pick a budget range in the short form below and I’ll tell you honestly what fits inside it."],
  ["How fast do you reply?", "Usually within a day. WhatsApp is the quickest way to reach me."],
];
