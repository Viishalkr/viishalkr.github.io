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
    gallery: [
      ["g1.jpg", 1600, 899, "A fighter jet streaks over a coastal city", "Every Extreme Speed"],
      ["g4.jpg", 1600, 899, "Illustrated scene from Every Extreme Speed", "Every Extreme Speed"],
      ["g2.jpg", 1600, 899, "An hourglass between the Sun and Earth", "Terrifying Facts About Time"],
      ["g3.jpg", 1600, 899, "Illustrated scene from Terrifying Facts About Time", "Terrifying Facts About Time"],
    ],
  },
  {
    slug: "goswagger-product-reels",
    title: "GoSwagger — Product Reels",
    tagline: "Motion reels for a personalised tee brand",
    category: "VIDEO",
    featured: true,
    cover: ["cover.jpg", 899, 1600],
    video: true,
    client: "GoSwagger (goswagger.in)",
    role: "Motion Design & Edit",
    year: "2026",
    objective:
      "GoSwagger prints tees with your name on them. They needed Instagram reels that explain that in seconds and show off each collection.",
    engineering:
      "Started from the brand: colours, type and products taken from goswagger.in, then a storyboard cut to a 120 BPM beat. Built in After Effects as one 30-second brand reel plus five 15-second category reels: Birthday, Couples, Family, Travel and Zodiac.",
    result: "Six vertical reels, 1080×1920, ready for Instagram and ads.",
    software: ["After Effects", "Premiere Pro"],
    gallery: [
      ["g1.jpg", 787, 1400, "Birthday reel frame", "Birthday"],
      ["g2.jpg", 787, 1400, "Couples reel frame", "Couples"],
      ["g3.jpg", 787, 1400, "Family reel frame", "Family"],
      ["g4.jpg", 787, 1400, "Travel reel frame", "Travel"],
      ["g5.jpg", 787, 1400, "Zodiac reel frame", "Zodiac"],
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
    gallery: [
      ["logo.jpg", 1200, 1200, "Shopfloor cube logo"],
      ["slide-2.jpg", 1080, 1350, "Carousel slide 2"],
      ["slide-3.jpg", 1080, 1350, "Carousel slide 3"],
      ["slide-4.jpg", 1080, 1350, "Carousel slide 4"],
      ["slide-5.jpg", 1080, 1350, "Carousel slide 5"],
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
    slug: "nuvista-holiday-campaign",
    title: "NuVista AI — Holiday Campaign",
    tagline: "Thanksgiving greeting and Christmas film storyboard",
    category: "DESIGN",
    featured: true,
    cover: ["shot10.jpg", 1456, 818],
    client: "NuVista AI",
    role: "Design & Storyboard",
    year: "2026",
    objective:
      "Seasonal content for NuVista AI: a Thanksgiving greeting, and a one-minute Christmas film that carries the brand's message of bringing scattered data together.",
    engineering:
      "The Christmas film, “Nuvi and the Tangled Night”, is told in 13 shots in a needle-felted, stop-motion look: a girl and a little knitted helper untangle her dad's yarn into one glowing tree. Every frame was storyboarded with NuVista navy and gold woven into the props, and the end card switches to the brand's house style.",
    result: "A Thanksgiving greeting and a 13-frame storyboard with script, ready for production.",
    gallery: [
      ["thanksgiving.jpg", 1254, 1254, "NuVista AI Thanksgiving greeting"],
      ["shot01.jpg", 1456, 818, "Storyboard shot 1", "Shot 1 — Christmas Eve"],
      ["shot02.jpg", 1456, 818, "Storyboard shot 2", "Shot 2"],
      ["shot06.jpg", 1456, 818, "Storyboard shot 6", "Shot 6 — Nuvi appears"],
      ["shot07.jpg", 1456, 818, "Storyboard shot 7", "Shot 7"],
      ["shot09.jpg", 1456, 818, "Storyboard shot 9", "Shot 9"],
      ["shot12.jpg", 1456, 818, "Storyboard shot 12", "Shot 12"],
    ],
  },
  {
    slug: "goswagger-raja-rani-reel",
    title: "GoSwagger — Raja & Rani AI Reel",
    tagline: "AI-generated product reel",
    category: "VIDEO",
    cover: ["cover.jpg", 899, 1600],
    video: true,
    client: "GoSwagger (goswagger.in)",
    role: "AI Video & Edit",
    year: "2026",
    objective: "Launch GoSwagger's Raja & Rani couple tees with a short, cinematic reel.",
    engineering:
      "Designed key frames with AI image generation, turned them into three video shots with an AI video model, then cut them with the real product shots and an Indian trap track in Premiere Pro.",
    result: "A 15-second vertical reel for Instagram.",
    software: ["Premiere Pro", "AI image & video generation"],
    gallery: [
      ["key-raja.jpg", 787, 1400, "Raja key frame"],
      ["key-rani.jpg", 787, 1400, "Rani key frame"],
      ["key-couple.jpg", 787, 1400, "Couple key frame"],
    ],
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
    slug: "nyc-engraving-reel",
    title: "NYC Engraving Reel",
    tagline: "Experimental animation",
    category: "VIDEO",
    cover: ["cover.jpg", 1600, 1199],
    video: true,
    role: "Concept, Animation & Edit",
    year: "2026",
    objective: "A personal experiment: bring old engraving-style illustrations of New York to life.",
    engineering:
      "Collected engraving-style artwork, cut out each element and animated the layers as a moving collage, with its own sound design.",
    result: "A 49-second experimental reel.",
    gallery: [
      ["g4.jpg", 1600, 1199, "NYC Engraving Reel frame"],
      ["g25.jpg", 1600, 1199, "NYC Engraving Reel frame"],
      ["g40.jpg", 1600, 1199, "NYC Engraving Reel frame"],
    ],
  },
];

// Sanity projects to show among the featured work on the home page.
export const FEATURED_SANITY_SLUGS = ["kashish"];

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
    stats: [],
    software: p.software ?? [],
    gallery: (p.gallery ?? []).map(([f, w, h, alt, caption]) => img(p.slug, f, w, h, alt, caption)),
    _updatedAt: "2026-12-19T00:00:00Z",
  };
});
