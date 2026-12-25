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
  goswagger: { name: "GoSwagger", tools: "Photoshop" },
  shopfloor: { name: "Shopfloor Agency", tools: "Photoshop", link: "https://shopflooragency.com" },
  kashreyy: { name: "kashreyy", tools: "Photoshop", link: "https://kashreyy.com" },
  lenzzz: { name: "Lenzzz", tools: "Photoshop, AI image generation" },
  turtle: { name: "Turtle Time Farms, Alabama", tools: "Photoshop, AI image generation" },
  doerte: { name: "Doerte, YouTube", tools: "" },
};

// Kind words, before the contact section. The first one is shown large.
// Only people's real words, with their permission. The same people are quoted
// in the main portfolio (next-portfolio/src/content/testimonials.js).
export const QUOTES = [
  { quote: "Thank you so much for the wonderful video. It has turned out really great once again! Now our viewers just need to recognize the high quality being delivered here.", name: "Doerte", about: "Space explainer videos on YouTube" },
  { quote: "Very very very impressive. I’m glad I found you.", name: "Ashutosh", about: "Works with me, on my design portfolio" },
  { quote: "I love it.", name: "Lindsey, Verasana", about: "On the intro animation" },
  { quote: "Great.", name: "Mert, passionfitfood.com", about: "On a short video" },
];

const p = (id, type, client, title, note, extra) => ({ id, type, client, title, note, ...extra });

export const PIECES = [
  p("dramanite-auditions", "poster", "ehsaas", "Dramanite Auditions", "An audition call that borrows from mid-century film posters: flat shapes, two figures and one projector beam that carries the list of roles."),
  p("dramanite-25", "poster", "ehsaas", "Dramanite ’25", "The main festival poster. A crowd of cartoon characters frames a bilingual logotype in maroon and yellow."),
  p("dramanite-teaser", "poster", "ehsaas", "Dramanite ’25, the teaser", "Black-and-white Hindi cinema, torn down the middle, over a heavy Devanagari logotype."),
  p("dramanite-coming-soon", "poster", "ehsaas", "Dramanite ’25, coming soon", "The whole campus piles into one auto. An illustrated teaser packed with inside jokes."),
  p("ehsaas-auditions", "poster", "ehsaas", "Ehsaas Auditions", "Auditions with a Mumbai theme, so the poster became a boarding pass on a postage stamp: date, time and venue sit where the flight details go."),
  p("ehsaas-tee", "tee", "ehsaas", "Ehsaas tee", "Merch for the dramatics society. Gothic lettering over the twin masks of comedy and tragedy, in one high-contrast print for an oversized tee.", { tools: "Photoshop, Illustrator" }),

  p("seven-exes", "poster", "exes", "My Seven Evil Exes", "The lead poster for my own film series: a torn, scratched close-up with the title stacked in taped boxes. Only one word is red."),
  p("seven-exes-eyes", "poster", "exes", "My Seven Evil Exes, eyes", "Four pairs of eyes in cut strips. Same title block, different stare."),
  p("seven-exes-smoke", "poster", "exes", "My Seven Evil Exes, red smoke", "“Clever as the devil and twice as pretty.” The lead poster, set on fire."),
  p("chand", "poster", "exes", "Chand", "Episode poster. A veil of light, a moon and one handwritten line."),
  p("payal", "poster", "exes", "Payal", "Episode poster. Thin white lines all lead to the anklet."),

  p("heritage-night", "poster", "pantheon", "Heritage Night", "A dancer strung like a puppet, built from one red. The type picks up the curve of her skirt."),
  p("pantheon-quiz", "poster", "pantheon", "Pantheon Quiz", "The same grid as the other event posters, moved into violet, with a question mark as the glowing centrepiece."),
  p("pantheon-dates", "poster", "pantheon", "Pantheon ’26, dates", "The announcement: a burning violet flower in orbit, with technical marks around the edge."),
  p("pantheon-wordmark", "brand", "pantheon", "Pantheon wordmark", "A custom geometric wordmark, drawn for the 2026 fest. Slices and folds in the letters hint at stone and circuitry."),
  p("pantheon-identity", "brand", "pantheon", "Pantheon identity", "Wordmark, column-and-laurel emblem and the purple field that launched the fest."),
  p("pantheon-core", "brand", "pantheon", "Pantheon core team", "Announcement for the organising team."),
  p("pantheon-merch", "tee", "pantheon", "Pantheon merch drop", "The official fest tee and the post that announced it."),
  p("pantheon-story", "brand", "pantheon", "Pantheon notice template", "A blank story template, so the team could post notices without breaking the look."),
  p("pantheon-letterhead", "brand", "pantheon", "Pantheon letterhead", "The identity on paper, with the emblem as a watermark."),

  p("fables-in-focus", "poster", "photo", "Fables in Focus", "A portrait split into tiles and shuffled between teal and red, for a photography event."),
  p("utkrisht", "poster", "photo", "Utkrisht", "Cover for a photography event: a handmade ghost and a lot of bokeh."),
  p("eid-e-milad", "poster", "photo", "Eid-e-Milad", "A greeting in deep green, gold and a scalloped arch."),

  p("sol-luna-tees", "tee", "goswagger", "Sol and Luna tees", "A couple set. Two prints that work alone and make sense together."),
  p("sol", "tee", "goswagger", "Sol", "The sun half of the pair, drawn like an old tarot card, with space for the buyer’s name."),
  p("luna", "tee", "goswagger", "Luna", "The moon half, in the same frame and ink."),
  p("born-wild-tee", "tee", "goswagger", "Born Wild tee", "The tiger on a black oversized tee."),
  p("born-wild", "tee", "goswagger", "Born Wild", "A crowned tiger in roses, with blackletter above and the buyer’s name in script below."),
  p("leo-tee", "tee", "goswagger", "Leo tee", "The Leo crest printed on navy."),
  p("leo", "tee", "goswagger", "Leo", "A zodiac crest in two inks, cream on navy."),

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

  p("lenzzz-vehicles", "merch", "lenzzz", "Lenzzz vehicle graphics", "Magnetic panels for a Sprinter van and a bus boat, with sizes, placement and colours."),
  p("lenzzz-range", "merch", "lenzzz", "Lenzzz merch range", "The full range on one board, from hoodies to business cards."),
  p("lenzzz-tee", "merch", "lenzzz", "Lenzzz premium tee", "Front, back and detail views, ready to hand to a supplier."),
  p("lenzzz-hoodie", "merch", "lenzzz", "Lenzzz premium hoodie", "Same board, heavier fabric, bigger mark on the back."),
  p("lenzzz-windbreaker", "merch", "lenzzz", "Lenzzz windbreaker", "The dark version of the board, for the most technical piece in the range."),

  p("turtle-range", "merch", "turtle", "Turtle Time Farms range", "“Live slow. Stay curious.” Sage, forest green and cream across the whole line."),
  p("turtle-windbreaker", "merch", "turtle", "Turtle Time Farms windbreaker", "Product board with colour options, details and the packable pouch."),
  p("turtle-vehicles", "merch", "turtle", "Turtle Time Farms vehicles", "Magnetic panels for a van and a bus boat, with a treeline along the base."),
  p("turtle-polo", "merch", "turtle", "Turtle Time Farms polo", "A mountain lake wraps the hem, front to back."),
  p("turtle-collection", "merch", "turtle", "Turtle Time Farms collection", "Tees, hoodie, six kinds of hat and everything you would take camping."),

  p("doerte-astronaut", "brand", "doerte", "Doerte’s astronaut", "Model sheet for a YouTube mascot: five angles, five moods and one cracked helmet."),
];

// The sections, in page order. `tab` is the short label in the menu.
export const SECTIONS = [
  {
    id: "posters", type: "poster", tab: "Posters", title: "Posters",
    line: "Festivals, film and theatre. Each one gets a single idea you can read from across the road.",
    pieces: [
      "dramanite-auditions", "seven-exes", "heritage-night", "fables-in-focus", "dramanite-25", "ehsaas-auditions",
      "seven-exes-eyes", "seven-exes-smoke", "chand", "payal", "pantheon-quiz", "pantheon-dates",
      "dramanite-teaser", "dramanite-coming-soon", "eid-e-milad", "utkrisht",
    ],
  },
  {
    id: "tees", type: "tee", tab: "T-shirts", title: "T-shirts",
    line: "Drawn to be worn: prints for a dramatics society, a college fest and a personalised tee brand.",
    pieces: ["ehsaas-tee", "born-wild", "leo", "sol", "luna", "sol-luna-tees", "born-wild-tee", "leo-tee", "pantheon-merch"],
  },
  {
    id: "brand", type: "brand", tab: "Brand", title: "Brand & social",
    line: "Logos, identities and launch posts that hold together as a set.",
    pieces: [
      "pantheon-wordmark", "pantheon-identity", "pantheon-core", "pantheon-story", "pantheon-letterhead",
      "shopfloor-logo", "shopfloor-1", "shopfloor-2", "shopfloor-3", "shopfloor-4", "shopfloor-5",
      "kashreyy-mark", "kashreyy-1", "kashreyy-2", "kashreyy-3", "kashreyy-4", "kashreyy-5", "doerte-astronaut",
    ],
  },
  {
    id: "merch", type: "merch", tab: "Merch", title: "Merch & vehicles",
    line: "Full product ranges, and the vans and boats that carry them.",
    pieces: [
      "lenzzz-vehicles", "lenzzz-hoodie", "turtle-range", "turtle-polo", "lenzzz-tee", "turtle-vehicles",
      "lenzzz-range", "turtle-windbreaker", "turtle-collection", "lenzzz-windbreaker",
    ],
  },
];

// The 3D ribbon, in order. Everything else is in the gallery below it.
export const RIBBON = [
  "ehsaas-tee", "seven-exes", "heritage-night", "turtle-vehicles", "sol", "dramanite-auditions", "pantheon-dates",
  "kashreyy-1", "born-wild", "lenzzz-hoodie", "fables-in-focus", "luna", "ehsaas-auditions", "shopfloor-1", "dramanite-25",
  "leo", "seven-exes-eyes", "pantheon-identity", "turtle-range", "chand", "sol-luna-tees", "pantheon-quiz",
  "shopfloor-logo", "seven-exes-smoke", "turtle-polo", "pantheon-merch", "leo-tee", "eid-e-milad", "lenzzz-vehicles",
  "payal", "kashreyy-mark", "dramanite-teaser", "born-wild-tee", "doerte-astronaut",
];

// The first design in the gallery.
export const FIRST = "ehsaas-tee";

// Real 9:16 designs, shown in the phone.
export const STORIES = ["pantheon-merch", "chand", "payal", "pantheon-story"];
