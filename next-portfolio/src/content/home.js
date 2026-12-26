// What the home page shows and in which order. The projects themselves live in
// localProjects.js and Sanity; this file only says how each one is presented.

import { BRAND_URL, MERCH_URL, UIUX_URL } from "../lib/site";

const w = (path) => `/work/${path}.jpg`;

// Every card, in order. The opening wall and the "All the work" row both use
// this list. `kind` is the filter it sits under. A film plays its preview clip.
// Leave `file` out to use the project's own cover. On the opening wall a design
// is shown whole; a film fills its card unless it is in WHOLE (it has words).
const card = (slug, kind, name, what, file) => ({ slug, kind, name, what, src: file ? w(`${slug}/${file}`) : null });

// My own concept projects. They live on the brand, UI/UX and merch sites, so the card
// opens the project there. Always say "concept": none of these are clients.
const BRAND = ["brand", BRAND_URL], UIUX = ["ui", UIUX_URL], MERCH = ["tee", MERCH_URL];
const concept = ([kind, site], project, name, what, file, wide = false) => ({ slug: project, kind, name, what, src: w(`concepts/${file}`), href: `${site}/${project}`, wide });
// Short films and reels from my Instagram. The card opens the reel there.
const reel = (id, file, name, what, wide = true) => ({ slug: file, kind: "film", name, what, src: w(`reels/${file}`), clip: `/work/reels/${file}.mp4`, href: `https://www.instagram.com/reel/${id}/`, away: true, wide });
const POSTERS = "event-poster-design";
export const CARDS = [
  card("ehsaas-tee-design", "tee", "Ehsaas tee", "T-shirt", "tee"),
  concept(BRAND, "awhile", "Awhile", "Concept tea brand", "awhile-shop-sign"),
  card("my-seven-evil-exes", "film", "My Seven Evil Exes", "Short films", "headphones"),
  concept(UIUX, "lull", "Lull", "Concept finance app", "lull-welcome"),
  card(POSTERS, "poster", "Dramanite Auditions", "Poster", "cover"),
  card("doerte-space-explainers", "film", "Doerte", "YouTube explainers", "g3"),
  card("shopfloor-agency-brand", "brand", "Shopfloor", "Brand and launch", "slide-1"),
  concept(MERCH, "lost-signal", "Lost Signal", "Concept tee", "lost-signal"),
  concept(UIUX, "tidewater", "Tidewater", "Concept dashboard", "tidewater-renewals", true),
  reel("DLPp77CNrtT", "baarish", "Baarish", "Reel, rain in Mesra"),
  card("pantheon-26-branding", "film", "Pantheon ’26", "Identity and teaser", "cover"),
  concept(BRAND, "samesy", "samesy", "Concept coffee brand", "samesy-stacked-mugs"),
  concept(MERCH, "marea-fc", "Marea FC", "Concept football shirt", "marea-fc"),
  concept(BRAND, "still-good", "Still Good", "Concept repair shop", "still-good-toaster-with-tag", true),
  card("shopfloor-agency-brand", "brand", "Shopfloor", "Launch, slide 4", "slide-4"),
  card(POSTERS, "poster", "Fables in Focus", "Poster", "fables"),
  concept(BRAND, "mag-6", "Mag 6", "Concept festival", "mag-6-tickets-and-wristband", true),
  reel("CzWHkgTPmmg", "dil-akhir-tu", "Dil Akhir Tu", "Poem on film"),
  card("kashish", "film", "KASHISH", "3.6M views reel", "s2"),
  concept(MERCH, "good-mess", "Good Mess", "Concept long sleeve", "good-mess"),
  concept(UIUX, "bedside", "Bedside", "Concept health app", "bedside-screens", true),
  card("kashreyy-brand-launch", "brand", "kashreyy", "Brand and launch", "slide-1"),
  concept(BRAND, "ahem", "Ahem", "Concept brand", "ahem-symbol-3d"),
  card(POSTERS, "poster", "Dramanite ’25, teaser", "Poster", "dramanite-teaser"),
  concept(UIUX, "perch", "Perch", "Concept chair shop", "perch-order", true),
  concept(MERCH, "moonlite-lanes", "Moonlite Lanes", "Concept jacket", "moonlite-lanes"),
  reel("DQWMUXHD538", "romanticizing-life", "Never stop romanticizing life", "Reel", false),
  card("nuvista-new-year-film", "film", "NuVista AI", "New Year film", "cover"),
  concept(BRAND, "awhile", "Awhile", "Tins, concept", "awhile-five-tins", true),
  card("pantheon-26-branding", "poster", "Pantheon Quiz", "Poster", "quiz"),
  concept(UIUX, "lull", "Lull", "Lock screen, concept", "lull-lock"),
  card("my-seven-evil-exes", "poster", "My Seven Evil Exes", "Film poster", "p1"),
  concept(BRAND, "still-good", "Still Good", "Tags, concept", "still-good-repair-tags"),
  concept(MERCH, "kuro-courier", "Kuro Courier", "Concept tee", "kuro-courier"),
  reel("DP9c6YPEaQL", "hum-dost-the", "Hum Dost The", "Short reel"),
  card("verasana-training-videos", "film", "Verasana", "Training films", "f8"),
  concept(UIUX, "longshade", "Longshade", "Planner, concept", "longshade-planner", true),
  card(POSTERS, "poster", "Ehsaas Auditions", "Poster", "ehsaas-auditions"),
  concept(BRAND, "samesy", "samesy", "Cups, concept", "samesy-cup-queue", true),
  card("pantheon-26-branding", "tee", "Pantheon merch", "T-shirt", "merch"),
  concept(UIUX, "tidewater", "Tidewater", "Phone, concept", "tidewater-lock"),
  card("shopfloor-agency-brand", "brand", "Shopfloor", "Launch, slide 2", "slide-2"),
  concept(MERCH, "soft-riot", "Soft Riot", "Concept hoodie", "soft-riot"),
  concept(BRAND, "mag-6", "Mag 6", "Poster, concept", "mag-6-poster"),
  card(POSTERS, "poster", "Dramanite ’25", "Poster", "dramanite-flex"),
  concept(UIUX, "perch", "Perch", "Phone, concept", "perch-screens", true),
  card("nuvista-aws-rising-star", "film", "NuVista AI", "AWS Rising Star", "cover"),
  concept(BRAND, "ahem", "Ahem", "App, concept", "ahem-three-phones", true),
  concept(MERCH, "slow-pour", "Slow Pour", "Concept tee", "slow-pour"),
  card("pantheon-26-branding", "brand", "Pantheon ’26", "Logo and emblem", "logo-purple"),
  concept(UIUX, "bedside", "Bedside", "Video hello, concept", "bedside-hello"),
  card(POSTERS, "poster", "Eid-e-Milad", "Poster", "eid"),
  concept(BRAND, "awhile", "Awhile", "App, concept", "awhile-brewing-app"),
  reel("Dg5PE6is1u4", "jindagi-ka-maqsad", "Jindagi Ka Maqsad", "Motion piece"),
  card("matrix-trade-explainers", "film", "Matrix Trade Institute", "Animated titles", "cover"),
  concept(MERCH, "hexmoor", "Hexmoor", "Concept tee", "hexmoor"),
  concept(UIUX, "lull", "Lull", "Screens, concept", "lull-screens", true),
  card("kashreyy-brand-launch", "brand", "kashreyy", "Launch, slide 3", "slide-3"),
  concept(BRAND, "still-good", "Still Good", "Symbol, concept", "still-good-steel-symbol"),
  card(POSTERS, "poster", "Dramanite ’25, coming soon", "Poster", "dramanite-coming-soon"),
  concept(UIUX, "longshade", "Longshade", "Driving, concept", "longshade-driving"),
  concept(MERCH, "big-catch", "Big Catch", "Concept sweatshirt", "big-catch"),
  card("bitotsav-25", "film", "BITOTSAV ’25", "Event film"),
  concept(BRAND, "samesy", "samesy", "App, concept", "samesy-app"),
  concept(UIUX, "longshade", "Longshade", "Concept trip app", "longshade-welcome"),
  concept(UIUX, "tidewater", "Tidewater", "Movement, concept", "tidewater-movement", true),
  card(POSTERS, "poster", "Utkrisht", "Poster", "utkrisht"),
  concept(BRAND, "ahem", "Ahem", "Billboard, concept", "ahem-billboard", true),
  card("warevolt-logo-animation", "film", "Warevolt", "Logo animation"),
  concept(MERCH, "lowbit-arcade", "Lowbit Arcade", "Concept hoodie", "lowbit-arcade"),
  concept(BRAND, "mag-6", "Mag 6", "Bus shelter, concept", "mag-6-bus-shelter"),
  card("kashreyy-brand-launch", "brand", "kashreyy", "Launch, slide 4", "slide-4"),
  card("pantheon-26-branding", "brand", "Pantheon ’26", "Letterhead", "letterhead"),
];
export const WHOLE = ["matrix-trade-explainers", "verasana-training-videos", "nuvista-new-year-film", "nuvista-aws-rising-star", "warevolt-logo-animation", "bitotsav-25", "pantheon-26-branding"];
export const WIDE = ["dramanite-flex", "utkrisht"];
export const KINDS = [["all", "Everything"], ["film", "Films"], ["poster", "Posters"], ["brand", "Brand"], ["ui", "UI/UX"], ["tee", "Merch"], ["photo", "Photos"]];

// Numbers over the reel. All real: see the KASHISH and Verasana projects.
export const NUMBERS = [
  [3.6, "M+", "views on one reel, all organic"],
  [20, "", "training videos for Verasana"],
  [10, "k", "people at the festival I led publicity for"],
];

// The credit under the screen, and the second each shot starts. It must match
// /reel/loop.mp4 (loop-small.mp4 has the same cut).
export const CREDITS = [
  [0, "Mood Indigo ’24", "Festival film for Ehsaas"],
  [1.6, "My Seven Evil Exes", "Episode 2, Chand"],
  [6.66, "Bitotsav ’25", "Festival teaser"],
  [7.6, "Dil Akhir Tu", "Poem on film"],
  [8.9, "My Seven Evil Exes", "Episode 2, Chand"],
  [9.9, "Dramanite ’25", "Theatre teaser"],
  [10.63, "My Seven Evil Exes", "Episode 2, Chand"],
  [16.33, "Bitotsav ’25", "Festival teaser"],
];

// The turning fan behind "Five portfolios".
export const FAN = [
  "event-poster-design/cover", "pantheon-26-branding/logo-purple", "ehsaas-tee-design/tee", "concepts/lull-welcome", "my-seven-evil-exes/headphones", "event-poster-design/fables",
  "doerte-space-explainers/g3", "concepts/moonlite-lanes", "shopfloor-agency-brand/slide-2", "concepts/bedside-hello", "event-poster-design/dramanite-teaser", "concepts/mag-6-poster",
].map(w);

// The dark room at the end of the page.
export const WALL = [
  "ehsaas-tee-design/tee", "concepts/awhile-five-tins", "event-poster-design/dramanite-flex", "shopfloor-agency-brand/slide-1", "concepts/lull-lock", "verasana-training-videos/f8", "pantheon-26-branding/logo-purple", "concepts/still-good-repair-tags",
  "my-seven-evil-exes/p1", "kashreyy-brand-launch/slide-1", "doerte-space-explainers/g3", "event-poster-design/fables", "concepts/marea-fc", "event-poster-design/ehsaas-auditions", "concepts/longshade-planner", "event-poster-design/eid",
  "matrix-trade-explainers/cover", "event-poster-design/cover", "concepts/tidewater-renewals", "concepts/good-mess", "concepts/ahem-symbol-3d", "pantheon-26-branding/quiz", "shopfloor-agency-brand/logo", "event-poster-design/utkrisht",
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

export const TOOLS = ["Premiere Pro", "After Effects", "Photoshop", "Illustrator", "Figma", "AI image generation", "AI video generation", "Colour grading", "Sound design"];

export const FAQ = [
  ["What can you make for me?", "Logos and brand kits, Instagram launches, posters, apps and websites, T-shirts and merch on the design side. YouTube explainers, reels, brand films, logo animation and title design on the video side."],
  ["Can one person really do both?", "Yes, and that’s the point. For Pantheon ’26 I drew the logo, designed the posters and merch, and animated the teaser, so everything looks like it came from the same place."],
  ["Do you work with clients outside India?", "Yes. I take commissions worldwide, and everything can happen over messages and shared files."],
  ["What should I send you first?", "One or two lines on what you need, where it will be used and when you need it. A logo, a script or a few references help, but they’re not required."],
  ["How much does it cost?", "It depends on the piece. Pick a budget range in the short form below and I’ll tell you honestly what fits inside it."],
  ["How fast do you reply?", "Usually within a day. WhatsApp is the quickest way to reach me."],
];
