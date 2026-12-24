// Projects stored in the code instead of Sanity. Their media lives in
// public/work/<slug>/. They are listed before the Sanity projects, in this
// order, and use the same fields as a Sanity project.
//
// To move one into Studio later: create it there with the same slug, then
// delete it here.

const img = (slug, file, width, height, alt, caption) => ({
  _key: `${slug}-${file}`,
  src: `/work/${slug}/${file}`,
  width,
  height,
  alt,
  caption,
});

const LOCAL_PROJECTS = [
  {
    slug: "doerte-space-explainers",
    title: "DOERTE — Space Explainer Videos",
    tagline: "Long-form YouTube explainers",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 1600, 899],
    video: true,
    client: "Doerte",
    role: "Video Editor",
    year: "2026",
    objective:
      "Turn a script and voiceover into an 8–9 minute YouTube explainer about space and physics that holds attention from the first second to the last.",
    engineering:
      "Every scene is an illustration, graded to one look and animated with slow camera moves, a hand-drawn border and small touches like blinking eyes. The edit follows the voice beat by beat, with sound design under every cut, and goes out as a 4K master.",
    result:
      "Finished videos include “Every Extreme Speed Explained in 9 Minutes” and “All 8 Terrifying Facts About Time Explained in 8 Minutes”, with Neptune and Saturn episodes in production.",
    software: ["Premiere Pro", "After Effects", "AI image generation"],
    ai: "The scene illustrations are made with AI image generation. The grade, animation, edit and sound design are mine.",
    process: [
      ["process-1.jpg", 1600, 900, "Gears around a clock-shaped gap, in warm gold", "First, a style test: rich colour and deep shadows"],
      ["process-2.jpg", 1600, 900, "The astronaut standing between two glowing screens", "Then the astronaut inside that style"],
      ["process-3.jpg", 1600, 900, "The astronaut floating past a blue planet", "The approved look for the character"],
      ["g1.jpg", 1600, 899, "A fighter jet over a coastal city, with a hand-drawn border", "A finished scene, with the hand-drawn border"],
    ],
    gallery: [
      ["g1.jpg", 1600, 899, "A fighter jet streaks over a coastal city", "Every Extreme Speed"],
      ["g4.jpg", 1600, 899, "Illustrated scene from Every Extreme Speed", "Every Extreme Speed"],
      ["g2.jpg", 1600, 899, "An hourglass between the Sun and Earth", "Terrifying Facts About Time"],
      ["g3.jpg", 1600, 899, "Illustrated scene from Terrifying Facts About Time", "Terrifying Facts About Time"],
    ],
  },
  {
    slug: "my-seven-evil-exes",
    title: "My Seven Evil Exes — Short Film Series",
    tagline: "A personal short film series, written and directed by me",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 1080, 1350],
    video: true,
    client: "Personal project",
    role: "Writer, Director, Editor & Poster Design",
    year: "2026",
    objective:
      "A Hindi short film series where each episode tells one relationship story, based on true events. I wanted every episode to feel like its own small film, with its own look and its own poster.",
    engineering:
      "I wrote, shot, directed and edited each episode, graded every one to its own mood, from neon pink and purple to warm café light, and wrote the handwritten-style subtitles. The series poster uses close-up eyes, torn paper and a stacked red-and-black title, and each episode gets a minimal poster of its own.",
    result:
      "Episode 1, “Koi Iktara”, and Episode 2, “Chand”, are finished, with a series poster in three variations and episode posters for Chand and Payal.",
    software: ["Premiere Pro", "Photoshop"],
    gallery: [
      ["p1.jpg", 1080, 1350, "My Seven Evil Exes poster, red version"],
      ["p4.jpg", 1080, 1350, "My Seven Evil Exes poster, dark version"],
      ["chand.jpg", 900, 1600, "Chand episode poster"],
      ["payal.jpg", 900, 1600, "Payal episode poster"],
      ["ep1.jpg", 640, 480, "Still from Episode 1, Koi Iktara", "EP 1 — Koi Iktara"],
      ["s30.jpg", 1440, 1080, "Still from Episode 2, Chand", "EP 2 — Chand"],
      ["s100.jpg", 1440, 1080, "Still from Episode 2, Chand", "EP 2 — Chand"],
      ["s130.jpg", 1440, 1080, "Still from Episode 2, Chand", "EP 2 — Chand"],
    ],
  },
  {
    slug: "pantheon-26-branding",
    title: "Pantheon '26 — Festival Branding & Teaser",
    tagline: "Logo, identity, posters, merch and the coming-soon teaser for BIT Mesra's tech fest",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 1600, 1066],
    video: true,
    client: "Pantheon, BIT Mesra",
    role: "Logo, Brand Identity, Posters, Merch & Motion",
    year: "2026",
    objective:
      "Pantheon is BIT Mesra's technology fest, \"celebrating next-gen technology\". It needed a whole identity for 2026: a logo, a system that works from Instagram to letterheads, posters for every event, merch, and a teaser to announce the fest was coming.",
    engineering:
      "I drew a custom geometric wordmark and a column-and-laurel emblem, then built the system around deep purple and black with a cosmic thread running through it. Each event got its own poster: Heritage Night in red, the Quiz in violet. I designed the official merch drop and the letterhead, and animated the coming-soon teaser in After Effects: a fast cyberpunk collage that snaps to white and lands on the wordmark and 2026.",
    result:
      "One identity carried across the whole fest: logo and emblem, Instagram launch, event posters, merch, stationery and the coming-soon teaser.",
    software: ["Illustrator", "Photoshop", "After Effects", "Premiere Pro"],
    process: [
      ["process-letters.jpg", 1600, 1100, "The eight letters of Pantheon as separate shapes", "Each letter is its own geometric shape"],
      ["process-wordmark.jpg", 1600, 1100, "The Pantheon wordmark in black", "Set together, they become the wordmark"],
      ["process-emblem.jpg", 1600, 1100, "A column with a laurel wreath, in white on purple", "The emblem: a column held by a laurel"],
      ["process-launch.jpg", 1600, 1100, "The wordmark and emblems on the purple launch background", "Both together on the Instagram launch"],
    ],
    gallery: [
      ["logo-purple.jpg", 1600, 1600, "Pantheon wordmark and emblems on the purple launch background", "Identity"],
      ["logo-black.jpg", 1600, 363, "Pantheon wordmark in black", "Wordmark"],
      ["heritage-night.jpg", 1281, 1600, "Heritage Night event poster", "Heritage Night"],
      ["quiz.jpg", 1280, 1600, "Pantheon Quiz event poster", "Pantheon Quiz"],
      ["merch.jpg", 900, 1600, "Official merch coming soon post", "Merch drop"],
      ["insta-notice.jpg", 900, 1600, "Instagram notice template", "Instagram system"],
      ["core-team.jpg", 1280, 1600, "CORE team announcement poster", "Core team"],
      ["letterhead.jpg", 1130, 1600, "Pantheon '26 letterhead", "Letterhead"],
    ],
  },
  {
    slug: "verasana-training-videos",
    title: "Verasana — Training Videos & App Launch",
    tagline: "Training series and app launch film for automotive service teams",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 1600, 899],
    video: true,
    client: "Verasana",
    role: "Video Editor & Motion Design",
    year: "2026",
    objective:
      "Verasana trains automotive service advisors. It needed a series of short lessons that teach a value-first way of talking to customers about tyres, brakes and repairs.",
    engineering:
      "Each lesson combines an AI presenter in a service-centre setting, product shots, animated title cards in Verasana's navy and gold, and burned-in captions. A logo sting and app walkthroughs keep the series consistent with the Verasana Go platform.",
    result:
      "A multi-part course covering value before price, why the conversation works and practical application, along with app tutorials, the AutoNation University onboarding series and a launch film for the Verasana Go app.",
    software: ["Premiere Pro", "After Effects", "AI video generation"],
    link: "/work/verasana-training-videos/app-launch.mp4",
    linkText: "Watch the app launch film",
    stats: [
      { _key: "videos", value: "20", label: "Onboarding videos delivered" },
      { _key: "minutes", value: "25 min", label: "Of finished content" },
    ],
    ai: "The presenter is AI-generated. The edit, title cards, logo animation and captions are mine.",
    gallery: [
      ["f8.jpg", 1600, 899, "Practical Application title card"],
      ["f15.jpg", 1600, 899, "Two tyres compared side by side"],
      ["logo.jpg", 1600, 899, "Verasana logo animation"],
      ["app.jpg", 1280, 720, "Verasana Go app walkthrough"],
      ["launch20.jpg", 1280, 720, "Verasana Go app launch film", "App launch film"],
      ["launch38.jpg", 1280, 720, "Verasana Driving Performance end card", "App launch film"],
    ],
  },
  {
    slug: "shopfloor-agency-brand",
    title: "Shopfloor — Brand & Launch Carousel",
    tagline: "Identity and social launch for a manufacturing marketing agency",
    category: "DESIGN",
    featured: true,
    cover: ["slide-1.jpg", 1080, 1350],
    client: "Shopfloor Agency",
    role: "Brand & Social Design",
    year: "2026",
    link: "https://shopflooragency.com",
    linkText: "shopflooragency.com",
    objective:
      "Shopfloor builds websites for US manufacturers. It needed a mark and an Instagram launch that feel industrial, precise and trustworthy.",
    engineering:
      "Designed a three-face cube logo in navy and blues, then a five-slide intro carousel around it: bold headline type, 3D machinery renders and one clear message per slide. Everything is built from a Photoshop script, so new posts stay on brand.",
    result: "Logo, Instagram profile picture and a five-slide launch carousel.",
    software: ["Photoshop"],
    process: [
      ["process-1.jpg", 1080, 1080, "Shopfloor Agency written in white on navy", "The profile picture started as plain type. The cube replaced it"],
      ["process-2.jpg", 1080, 1350, "A dense first version of the launch post", "First launch post: every message on one image"],
      ["process-3.jpg", 1080, 1350, "A simpler post over a photo of a factory floor", "Second try: one sentence over a factory floor"],
      ["process-4.jpg", 1080, 1350, "The first slide of the first carousel version", "Then a carousel, with one message per slide"],
      ["slide-1.jpg", 1080, 1350, "The final first slide with a 3D machine", "Final: a 3D machine render replaces the dark photo"],
    ],
    gallery: [
      ["logo.jpg", 1200, 1200, "Shopfloor cube logo"],
      ["slide-2.jpg", 1080, 1350, "Carousel slide 2"],
      ["slide-3.jpg", 1080, 1350, "Carousel slide 3"],
      ["slide-4.jpg", 1080, 1350, "Carousel slide 4"],
      ["slide-5.jpg", 1080, 1350, "Carousel slide 5"],
    ],
  },
  {
    slug: "lenzzz-brand-merch",
    title: "Lenzzz — Merch & Vehicle Graphics",
    tagline: "Branded apparel, gear and van wraps for a data company",
    category: "DESIGN",
    featured: true,
    cover: ["cover.jpg", 1600, 1066],
    client: "Lenzzz",
    role: "Brand & Merch Design",
    year: "2026",
    objective:
      "Lenzzz wanted its brand on everything its team wears and drives, from t-shirts to a Sprinter van, without losing the clean, premium look of the logo.",
    engineering:
      "Built a navy-and-gold system around the tagline “Right Data. Right Place. All the Time.”, with a dotted gradient and a single gold accent line. Each item has a presentation board with front, back and detail views, specs, colours and sizes.",
    result:
      "Presentation boards for a full merch range (t-shirt, hoodie, windbreaker, drinkware, bags and stationery) and magnetic vehicle graphics for a van and a bus boat.",
    software: ["Photoshop", "AI image generation"],
    ai: "AI image generation helped make the product scenes. The brand system, layouts and boards are mine.",
    gallery: [
      ["g2.jpg", 1600, 1066, "Lenzzz merch range"],
      ["g3.jpg", 1600, 1066, "Lenzzz premium t-shirt board"],
      ["g4.jpg", 1600, 1066, "Lenzzz premium hoodie board"],
      ["g5.jpg", 1600, 1066, "Lenzzz windbreaker board"],
    ],
  },
  {
    slug: "kashreyy-brand-launch",
    title: "kashreyy — Brand & Launch Carousel",
    tagline: "Social identity for a B2B SaaS growth studio",
    category: "DESIGN",
    featured: true,
    cover: ["slide-1.jpg", 1080, 1350],
    client: "kashreyy",
    role: "Brand & Social Design",
    year: "2026",
    link: "https://kashreyy.com",
    linkText: "kashreyy.com",
    objective:
      "kashreyy helps US SaaS teams turn website visitors into demos. Its Instagram had to speak to software founders from the first post.",
    engineering:
      "Set the system first: deep green #00371b, accent #7fbc9d, Inter, and a funnel mark made of three stacked bars. Then designed a five-slide intro carousel that mixes big type, an italic accent word and simple product-style UI.",
    result: "Profile picture, brand rules and a five-slide launch carousel.",
    software: ["Photoshop"],
    gallery: [
      ["slide-2.jpg", 1080, 1350, "Carousel slide 2"],
      ["slide-3.jpg", 1080, 1350, "Carousel slide 3"],
      ["slide-4.jpg", 1080, 1350, "Carousel slide 4"],
      ["slide-5.jpg", 1080, 1350, "Carousel slide 5"],
      ["profile.jpg", 800, 800, "kashreyy profile picture"],
    ],
  },
  {
    slug: "event-poster-design",
    title: "Event & Poster Design",
    tagline: "Posters and teasers for college theatre and photography events",
    category: "DESIGN",
    featured: true,
    cover: ["fables.jpg", 1600, 1600],
    // Each of these gets its own card on the home spiral and opens this project.
    spiral: [
      ["fables.jpg", 1600, 1600, "Fables in Focus"],
      ["ehsaas-auditions.jpg", 1280, 1600, "Ehsaas Auditions"],
      ["dramanite-teaser.jpg", 1280, 1600, "Dramanite '25 Teaser"],
      ["dramanite-coming-soon.jpg", 1280, 1600, "Dramanite '25 Coming Soon"],
      ["dramanite-flex.jpg", 1600, 1200, "Dramanite '25"],
    ],
    client: "Ehsaas Dramatics Society & the college photography club",
    role: "Poster Design",
    year: "2024–2025",
    objective:
      "The college dramatics society and photography club needed posters that would get students to show up: audition calls, teasers, main event posters and festive greetings.",
    engineering:
      "Every piece starts from one idea and a matching style. Dramanite '25 runs from black-and-white Hindi cinema teasers with a heavy Devanagari logotype to a cartoon-collage main poster. The Ehsaas auditions poster is styled as a Mumbai boarding pass, Dramanite Auditions borrows mid-century film posters, and Fables in Focus uses a split-tile portrait in teal and red.",
    result:
      "A full year of event graphics, from audition calls to the main festival poster.",
    software: ["Photoshop"],
    gallery: [
      ["dramanite-flex.jpg", 1600, 1200, "Dramanite '25 main event poster", "Dramanite '25 — main poster"],
      ["dramanite-teaser.jpg", 1280, 1600, "Dramanite coming soon teaser", "Dramanite '25 — teaser"],
      ["dramanite-coming-soon.jpg", 1280, 1600, "Dramanite illustrated coming soon poster", "Dramanite '25 — teaser"],
      ["ehsaas-auditions.jpg", 1280, 1600, "Ehsaas auditions poster styled as a boarding pass"],
      ["utkrisht.jpg", 1600, 1066, "Utkrisht photography event cover"],
      ["eid.jpg", 1280, 1600, "Eid-e-Milad greeting"],
      ["cover.jpg", 1280, 1600, "Dramanite auditions poster"],
    ],
  },
  {
    slug: "ehsaas-tee-design",
    title: "Ehsaas — T-shirt Design",
    tagline: "Streetwear merch for the college dramatics society",
    category: "DESIGN",
    featured: true,
    cover: ["tee.jpg", 1267, 1600],
    client: "Ehsaas Dramatics Society",
    role: "Merchandise Design",
    objective:
      "A bold merch graphic for the college dramatics society: something members would wear off stage, that still says theatre at first glance.",
    engineering:
      "Monochrome artwork, gothic lettering and the twin comedy and tragedy masks, built as a high-contrast print that holds up on an oversized tee.",
    result: "A print-ready T-shirt design for the society's merch run.",
    software: ["Photoshop", "Illustrator"],
    gallery: [],
  },
  {
    slug: "goswagger-tee-designs",
    title: "GoSwagger — Tee Designs",
    tagline: "Illustrated print designs and mockups",
    category: "DESIGN",
    featured: true,
    cover: ["mockup-sol-luna.jpg", 2000, 1200],
    client: "GoSwagger (goswagger.in)",
    role: "Graphic Design",
    year: "2026",
    objective:
      "New print designs for GoSwagger's personalised tees, each with space for the buyer's name.",
    engineering:
      "Detailed, vintage-style illustrations: a Born Wild tiger, a Leo zodiac crest and a Sol & Luna couple set that pairs as sun and moon. Each was prepared as print-ready artwork, then placed on photo mockups.",
    result: "Four print designs and three product mockups.",
    software: ["Photoshop"],
    gallery: [
      ["mockup-born-wild.jpg", 1666, 2000, "Born Wild tee mockup"],
      ["mockup-leo.jpg", 1666, 2000, "Leo tee mockup"],
      ["01_Born_Wild_Tiger.jpg", 1200, 1500, "Born Wild tiger design"],
      ["02_Leo_Zodiac.jpg", 1200, 1500, "Leo zodiac design"],
      ["03_Couple_Sol_Sun.jpg", 1200, 1500, "Sol couple design"],
      ["04_Couple_Luna_Moon.jpg", 1200, 1500, "Luna couple design"],
    ],
  },
  {
    slug: "nuvista-new-year-film",
    title: "NuVista AI — New Year Film",
    tagline: "Year-in-review brand film",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 1600, 899],
    video: true,
    client: "NuVista AI",
    role: "Motion Design & Edit",
    year: "2026",
    objective:
      "A New Year film for NuVista AI, an AWS partner, looking back on the year's milestones.",
    engineering:
      "Animated the year's highlights, including its AWS partner competencies, in NuVista's navy-and-gold house style, cut to music.",
    result: "A 2½-minute 16:9 film for LinkedIn and the website.",
    software: ["After Effects", "Premiere Pro"],
    gallery: [
      ["g5.jpg", 1600, 899, "New Year film frame"],
      ["g45.jpg", 1600, 899, "New Year film frame"],
      ["g90.jpg", 1600, 899, "New Year film frame"],
      ["g140.jpg", 1600, 899, "New Year film frame"],
    ],
  },
  {
    slug: "doerte-character-design",
    title: "DOERTE — Character Design",
    tagline: "Mascot turnaround and expression sheet",
    category: "DESIGN",
    featured: true,
    cover: ["sheet.jpg", 1600, 1066],
    client: "Doerte",
    role: "Character Design",
    year: "2026",
    objective:
      "A recurring character for the Doerte channel: a small astronaut kid who can react to everything the videos explain.",
    engineering:
      "A full model sheet so the character stays consistent across every video: front, three-quarter, side and back views, five expressions (happy, nervous, shocked, amazed, “dead”) and a cracked-helmet danger state.",
    result: "One character sheet, used to keep every scene on model.",
    gallery: [],
  },
  {
    slug: "nuvista-aws-rising-star",
    title: "NuVista AI — AWS Rising Star Finalist",
    tagline: "Announcement motion graphic",
    category: "VIDEO",
    cover: ["cover.jpg", 1600, 899],
    video: true,
    client: "NuVista AI",
    role: "Motion Design",
    year: "2026",
    objective: "Announce NuVista AI as a finalist for an AWS Rising Star award.",
    engineering:
      "Built in After Effects from layered brand assets: the NuVista mark, AWS logo, ribbon and type, animated in sequence with its own music and sound design.",
    result: "An 18-second announcement film.",
    software: ["After Effects"],
    gallery: [
      ["g3.jpg", 1600, 899, "Announcement frame"],
      ["g8.jpg", 1600, 899, "Announcement frame"],
      ["g16.jpg", 1600, 899, "Announcement frame"],
    ],
  },
  {
    slug: "turtle-time-farms-merch",
    title: "Turtle Time Farms — Merch Collection",
    tagline: "Outdoor apparel and vehicle graphics for a farm in Mentone, Alabama",
    category: "DESIGN",
    cover: ["cover.jpg", 1600, 1066],
    client: "Turtle Time Farms",
    role: "Brand & Merch Design",
    year: "2026",
    objective:
      "Turn the Turtle Time Farms logo into a merch line that feels outdoorsy, calm and made to last: “Live slow. Stay curious.”",
    engineering:
      "Worked in a sage, forest-green and cream palette with mountain and pine illustrations. Designed polos, a windbreaker, hats, drinkware, bags and camping gear, plus magnetic panels for a van and a bus boat, each shown on a lifestyle board.",
    result: "A full collection of product boards and a vehicle graphics package.",
    software: ["Photoshop", "AI image generation"],
    ai: "AI image generation helped make the product scenes. The brand system, layouts and boards are mine.",
    gallery: [
      ["g1.jpg", 1600, 1280, "Turtle Time Farms windbreaker board"],
      ["g4.jpg", 1600, 1280, "Turtle Time Farms polo shirt"],
      ["g5.jpg", 1600, 1280, "Turtle Time Farms merch range"],
      ["g3.jpg", 1600, 1066, "Turtle Time Farms vehicle graphics"],
    ],
  },
  {
    slug: "matrix-trade-explainers",
    title: "Matrix Trade Institute — Explainer Titles",
    tagline: "Animated openers for an automotive technician course",
    category: "VIDEO",
    cover: ["cover.jpg", 1280, 720],
    video: true,
    client: "Matrix Trade Institute",
    role: "Motion Design & Edit",
    year: "2026",
    objective:
      "Matrix Trade Institute teaches suspension, steering and wheel alignment. Every lesson needed a clear, consistent opener so students know exactly what comes next.",
    engineering:
      "Designed one blue-and-white title template and animated each lesson's title into it, from shock absorbers and camber to tyre wear, the subframe and the steering system. The lessons themselves are cut with colour correction and subtitles.",
    result: "Title animations for three days of lessons, shown here as one reel.",
    software: ["After Effects", "Premiere Pro"],
    gallery: [
      ["g8.jpg", 1280, 720, "Camber title card"],
      ["g13.jpg", 1280, 720, "Tyre wear title card"],
      ["g23.jpg", 1280, 720, "Subframe title card"],
      ["g33.jpg", 1280, 720, "Steering system title card"],
    ],
  },
];

// Sanity projects to show among the featured work on the home page.
export const FEATURED_SANITY_SLUGS = ["kashish"];

// Sanity projects left out of the work list, the sitemap and next/previous
// links (older college work, and the first Verasana video, which now sits in
// the Verasana project above). Their pages still open from a direct link.
// Remove a slug here to bring it back.
export const HIDDEN_SANITY_SLUGS = [
  "verasana",
  "growth-stack-advisory",
  "scyberx",
  "utkrisht",
  "ehsaas",
  "ehsaas-auditions",
  "eid-e-milad",
  "fables-in-focus",
  "dramanite-25",
  "dramanite-25-coming-soon",
  "dramanite-26",
  "dramanite-26-coming-soon",
  "dramanite-auditions",
  "bitotsav-25-hype-roll",
];

// Fields written here replace the same fields of a Sanity project, for
// copy and stills that are easier to keep in code. Gallery files live in
// public/work/<slug>/.
const SANITY_OVERRIDES = {
  kashish: {
    title: "KASHISH — Viral Instagram Reel",
    tagline: "A 16-second reel that passed 3.6M views",
    role: "Editing & Colour",
    objective:
      "A 16-second Instagram reel built around one caption: “That one extrovert बिहारन”. It had to land in the first second, feel relatable enough to share, and loop cleanly so people watch it more than once.",
    engineering:
      "The edit opens on an extreme close-up and cuts between tight details (lips, an eye, hands on a phone) and wider shots on campus, with every cut timed to the music. A warm, soft grade keeps skin tones natural, and the caption stays on screen for the whole reel so the joke works with the sound off.",
    result:
      "The reel reached more than 3.6 million views on Instagram, with no paid promotion. It's the clearest proof of what pacing and a strong first frame do for retention.",
    software: ["Premiere Pro", "Colour grading"],
    stats: [
      { _key: "views", value: "3.6M+", label: "Instagram views" },
      { _key: "length", value: "16s", label: "Runtime" },
      { _key: "paid", value: "Organic", label: "No paid promotion" },
    ],
    gallery: [
      ["s1.jpg", 1080, 1080, "Extreme close-up opening shot with caption"],
      ["s2.jpg", 1080, 1080, "Close-up of an eye"],
      ["s3.jpg", 1080, 1080, "Profile close-up"],
      ["s4.jpg", 1080, 1080, "Hands holding a phone on campus"],
    ],
  },
};

export function applyOverride(project) {
  const o = project && SANITY_OVERRIDES[project.slug];
  if (!o) return project;
  return {
    ...project,
    ...o,
    gallery: o.gallery
      ? o.gallery.map(([f, w, h, alt, caption]) => img(project.slug, f, w, h, alt, caption))
      : project.gallery,
  };
}

export const localProjects = LOCAL_PROJECTS.map((p, i) => {
  const [file, width, height] = p.cover;
  return {
    _id: `local-${p.slug}`,
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    category: p.category,
    featured: Boolean(p.featured),
    order: i + 1,
    src: `/work/${p.slug}/${file}`,
    width,
    height,
    lqip: null,
    videoUrl: p.video ? `/work/${p.slug}/video.mp4` : null,
    previewUrl: p.video ? `/work/${p.slug}/preview.mp4` : null,
    link: p.link ?? null,
    linkText: p.linkText ?? null,
    client: p.client ?? null,
    role: p.role ?? null,
    year: p.year ?? null,
    objective: p.objective ?? null,
    engineering: p.engineering ?? null,
    result: p.result ?? null,
    stats: p.stats ?? [],
    software: p.software ?? [],
    ai: p.ai ?? null,
    process: (p.process ?? []).map(([f, w, h, alt, caption]) => img(p.slug, f, w, h, alt, caption)),
    gallery: (p.gallery ?? []).map(([f, w, h, alt, caption]) => img(p.slug, f, w, h, alt, caption)),
    spiral: (p.spiral ?? []).map(([f, width, height, title]) => ({ src: `/work/${p.slug}/${f}`, width, height, title })),
    _updatedAt: "2026-12-19T00:00:00Z",
  };
});
