// Everything on the site. Each design is one entry in PIECES.
//
// To add a design:
//   1. put the image in images/<id>.jpg
//   2. add it to PIECES
//   3. add its id to its section in SECTIONS, where you want it to appear.
//      Rows are worked out for you: always full, never cropped, equal gaps.
//   4. to put it in the 3D ribbon too, add its id to RIBBON

export const SITE = {
  name: "Vishal Kumar",
  email: "kumarvishal1627@gmail.com",
  whatsapp: "916203899720",
  film: "https://vishalkr.vercel.app",
  brand: "https://vishalkrbrand.vercel.app",
  uiux: "https://vishalkruiux.vercel.app",
  merch: "https://vishalkrmerch.vercel.app",
  socials: [
    ["Instagram", "https://www.instagram.com/viishal.kr"],
    ["Behance", "https://www.behance.net/vishalkumar240"],
    ["LinkedIn", "https://www.linkedin.com/in/vishal-kumar-3a81271a1"],
  ],
};

// Shared facts, shown next to each design when it is open.
export const CLIENTS = {
  pantheon: { name: "Pantheon ’26, BIT Mesra", tools: "Illustrator, Photoshop" },
  exes: { name: "My Seven Evil Exes, short film series", caption: "Short film series", tools: "Photoshop" },
  ehsaas: { name: "Ehsaas Dramatics Society", tools: "Photoshop" },
  photo: { name: "College photography club", tools: "Photoshop" },
  shopfloor: { name: "Shopfloor Agency", tools: "Photoshop", link: "https://shopflooragency.com" },
  kashreyy: { name: "kashreyy", tools: "Photoshop", link: "https://kashreyy.com" },
};

// Kind words, before the contact section. The first one is shown large.
// Only people's real words, with their permission. The same people are quoted
// in the main portfolio (next-portfolio/src/content/testimonials.js).
export const QUOTES = [
  { quote: "Thank you so much for the wonderful video. It has turned out really great once again! Now our viewers just need to recognize the high quality being delivered here.", name: "Doerte", role: "My client", about: "Space explainer videos on YouTube" },
  { quote: "Very very very impressive. I’m glad I found you.", name: "Ashutosh", role: "My work partner", about: "On my design portfolio" },
  { quote: "I love it.", name: "Lindsey, Verasana", role: "My client", about: "On the intro animation" },
  { quote: "Great.", name: "Mert, passionfitfood.com", role: "My client", about: "On a short video" },
];

const p = (id, type, client, title, note, extra) => ({ id, type, client, title, note, ...extra });

export const PIECES = [
  p("dramanite-auditions", "poster", "ehsaas", "Dramanite Auditions", "An audition call that borrows from mid-century film posters: flat shapes, two figures and one projector beam that carries the list of roles."),
  p("dramanite-25", "poster", "ehsaas", "Dramanite ’25", "The main festival poster. A crowd of cartoon characters frames a bilingual logotype in maroon and yellow."),
  p("dramanite-teaser", "poster", "ehsaas", "Dramanite ’25, the teaser", "Black-and-white Hindi cinema, torn down the middle, over a heavy Devanagari logotype."),
  p("dramanite-coming-soon", "poster", "ehsaas", "Dramanite ’25, coming soon", "The whole campus piles into one auto. An illustrated teaser packed with inside jokes."),
  p("ehsaas-auditions", "poster", "ehsaas", "Ehsaas Auditions", "Auditions with a Mumbai theme, so the poster became a boarding pass on a postage stamp: date, time and venue sit where the flight details go."),
  p("ehsaas-tee", "tee", "ehsaas", "Ehsaas tee", "Merch for the dramatics society. Gothic lettering over the twin masks of comedy and tragedy, in one high-contrast print for an oversized tee.", { tools: "Photoshop, Illustrator" }),

  p("seven-exes-eyes", "poster", "exes", "My Seven Evil Exes", "The poster for my own film series: four pairs of eyes in cut strips, with the title stacked in taped boxes and one flash of red."),

  p("pantheon-quiz", "poster", "pantheon", "Pantheon Quiz", "The same grid as the other event posters, moved into violet, with a question mark as the glowing centrepiece."),
  p("pantheon-dates", "poster", "pantheon", "Pantheon ’26, dates", "The announcement: a burning violet flower in orbit, with technical marks around the edge."),
  p("pantheon-wordmark", "brand", "pantheon", "Pantheon wordmark", "A custom geometric wordmark, drawn for the 2026 fest. Slices and folds in the letters hint at stone and circuitry."),
  p("pantheon-identity", "brand", "pantheon", "Pantheon identity", "Wordmark, column-and-laurel emblem and the purple field that launched the fest."),
  p("pantheon-merch", "tee", "pantheon", "Pantheon merch drop", "The official fest tee and the post that announced it."),
  p("pantheon-story", "brand", "pantheon", "Pantheon notice template", "A blank story template, so the team could post notices without breaking the look."),
  p("pantheon-letterhead", "brand", "pantheon", "Pantheon letterhead", "The identity on paper, with the emblem as a watermark."),

  p("fables-in-focus", "poster", "photo", "Fables in Focus", "A portrait split into tiles and shuffled between teal and red, for a photography event."),
  p("utkrisht", "poster", "photo", "Utkrisht", "Cover for a photography event: a handmade ghost and a lot of bokeh."),
  p("eid-e-milad", "poster", "photo", "Eid-e-Milad", "A greeting in deep green, gold and a scalloped arch."),


  p("shopfloor-logo", "brand", "shopfloor", "Shopfloor logo", "A machined block with a drilled hole: three faces, three blues."),
  p("shopfloor-1", "brand", "shopfloor", "Shopfloor launch, 1 of 5", "The opening slide of the launch carousel. Bold headline, one machine, one message."),
  p("shopfloor-2", "brand", "shopfloor", "Shopfloor launch, 2 of 5", "Who it is for: manufacturers, and the engineers who buy from them."),
  p("shopfloor-3", "brand", "shopfloor", "Shopfloor launch, 3 of 5", "What it does, shown as a dart in the centre."),
  p("shopfloor-4", "brand", "shopfloor", "Shopfloor launch, 4 of 5", "How long it takes, shown as a stopwatch."),
  p("shopfloor-5", "brand", "shopfloor", "Shopfloor launch, 5 of 5", "The logo comes back as a solid object to close the set."),

  p("kashreyy-mark", "brand", "kashreyy", "kashreyy mark", "A funnel made of three bars. The last one, the customer, is the only one in colour."),
  p("kashreyy-1", "brand", "kashreyy", "kashreyy launch, 1 of 5", "Big plain type with one word in italic, over a sketch of the product."),
  p("kashreyy-2", "brand", "kashreyy", "kashreyy launch, 2 of 5", "Who it is for, in two cards."),
  p("kashreyy-3", "brand", "kashreyy", "kashreyy launch, 3 of 5", "Four prices, readable at thumb size."),
  p("kashreyy-4", "brand", "kashreyy", "kashreyy launch, 4 of 5", "One number does the talking."),
  p("kashreyy-5", "brand", "kashreyy", "kashreyy launch, 5 of 5", "The closing slide, with the web address drawn as the button."),



];

// The sections, in page order. `tab` is the short label in the menu.
export const SECTIONS = [
  {
    id: "posters", type: "poster", tab: "Posters", title: "Posters",
    line: "Festivals, film and theatre. Each one gets a single idea you can read from across the road.",
    pieces: [
      "dramanite-auditions", "fables-in-focus", "dramanite-25", "ehsaas-auditions",
      "seven-exes-eyes", "pantheon-quiz", "pantheon-dates",
      "dramanite-teaser", "dramanite-coming-soon", "eid-e-milad", "utkrisht",
    ],
  },
  {
    id: "tees", type: "tee", tab: "T-shirts", title: "T-shirts",
    line: "Drawn to be worn: prints for a dramatics society and a college fest.",
    pieces: ["ehsaas-tee", "pantheon-merch"],
  },
  {
    id: "brand", type: "brand", tab: "Brand", title: "Brand & social",
    line: "Logos, identities and launch posts that hold together as a set.",
    pieces: [
      "pantheon-wordmark", "pantheon-identity", "pantheon-story", "pantheon-letterhead",
      "shopfloor-logo", "shopfloor-1", "shopfloor-2", "shopfloor-3", "shopfloor-4", "shopfloor-5",
      "kashreyy-mark", "kashreyy-1", "kashreyy-2", "kashreyy-3", "kashreyy-4", "kashreyy-5",
    ],
  },
];

// The 3D ribbon, in order. Everything else is in the gallery below it.
export const RIBBON = [
  "ehsaas-tee", "seven-exes-eyes", "dramanite-auditions", "pantheon-identity", "kashreyy-1", "fables-in-focus", "pantheon-dates",
  "ehsaas-auditions", "shopfloor-1", "dramanite-25", "pantheon-quiz", "kashreyy-mark", "dramanite-teaser", "pantheon-merch",
  "shopfloor-logo", "eid-e-milad", "kashreyy-4", "dramanite-coming-soon", "shopfloor-5", "utkrisht", "pantheon-letterhead",
  "kashreyy-3", "shopfloor-2", "pantheon-story", "shopfloor-4",
];

// The first design in the gallery.
export const FIRST = "ehsaas-tee";

// Real 9:16 designs, shown in the phones.
export const STORIES = ["pantheon-merch", "pantheon-story"];
