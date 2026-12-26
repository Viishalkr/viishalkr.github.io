// Everything the site says. Screens are listed by their Figma export name:
// [file in raw/<project>/screens, label].
export const SITE = {
  name: "Vishal Kumar",
  email: "kumarvishal1627@gmail.com",
  whatsapp: "916203899720",
  film: "https://vishalkr.vercel.app",
  brand: "https://vishalkrbrand.vercel.app",
  merch: "https://vishalkrmerch.vercel.app",
  graphic: "https://vishalkr-design.vercel.app",
  socials: [
    ["Instagram", "https://www.instagram.com/viishal.kr"],
    ["Behance", "https://www.behance.net/vishalkumar240"],
    ["LinkedIn", "https://www.linkedin.com/in/vishal-kumar-3a81271a1"],
  ],
};

const phone = (...l) => l.map(([file, label]) => ({ file: `phone ${file}`, label, kind: "phone" }));
const desk = (...l) => l.map(([file, label]) => ({ file: `desk ${file}`, label, kind: "desk" }));

export const PROJECTS = [
  {
    id: "lull", name: "Lull", kind: "Finance app", scope: "16 phone screens",
    question: "How long will my money last?", answer: "59 days",
    title: "Money, measured in days",
    lead: "Freelance pay comes in lumps. Lull shows how many days it covers, so a quiet month stops being a surprise.",
    bg: "#160a2b", ink: "#f6f3fa", accent: "#8330f5", on: "#ffffff", tag: "#7a2bea",
    font: "Inter", button: "Split $2,400", colours: ["#0b0a0f", "#16141c", "#8330f5", "#c9a6ff", "#f6f3fa"],
    part: "Product design, UI, 3D and prototype",
    problem: ["A bank balance says how much. It never says how long.", "I designed Lull for people whose income arrives late, early or all at once. It takes one idea, days of cover, and builds the whole app around it: the home screen, the calendar, even the question of whether to buy something."],
    parts: [
      ["The ring is the balance", "It fills when a client pays and empties one day at a time. Tax and treats sit in their own pots and are never counted as money to live on.", ["Home", "Pots", "Tax pot"]],
      ["Payday takes two taps", "The money is split before it can be spent. Then the calendar fills up, with the new days in white: 59 becomes 77 after one $2,400 payment.", ["Lock screen", "Payment received", "Your cover"]],
      ["A price tag, in days", "$270 is hard to judge on its own. Three days is not. Lull answers, then finds a better moment.", ["Enter a price", "Can I buy this?"]],
      ["Quiet months get a plan", "When cover runs low, the ring goes dark and Lull offers small moves, each one priced in days.", ["Quiet month", "Send a nudge"]],
    ],
    tests: ["Is a day count more calming than a balance?", "Do people separate tax before they spend it?", "Does a message that is already written get sent sooner?"],
    screens: phone(["Welcome", "Welcome"], ["Connect", "Connect"], ["Monthly costs", "Monthly costs"], ["Home", "Home"], ["Lock screen", "Lock screen"], ["Payment received", "Payday"], ["Your cover", "Your cover"], ["Coming in", "Coming in"], ["Send a nudge", "Send a nudge"], ["Enter a price", "Enter a price"], ["Can I buy this?", "Can I buy this?"], ["Spending", "Spending"], ["Transaction", "Transaction"], ["Pots", "Pots"], ["Tax pot", "Tax pot"], ["Quiet month", "Quiet month"]),
  },
  {
    id: "tidewater", name: "Tidewater", kind: "Analytics dashboard", scope: "12 desktop and 4 phone screens",
    question: "Why did revenue move?", answer: "$27,600 left",
    title: "Know why revenue moved",
    lead: "A dashboard that traces every gain and loss to the accounts behind it.",
    bg: "#0a0b0a", ink: "#f4f6f0", accent: "#c6ff2e", on: "#0a0b0a", tag: "#1b1e1a",
    font: "Geist", button: "Plan a win-back", colours: ["#0a0b0a", "#1b1e1a", "#8d9488", "#f4f6f0", "#c6ff2e"],
    part: "Product design, UI, 3D and prototype",
    problem: ["A revenue chart tells you the number moved. It rarely tells you which customers moved it.", "Tidewater is for finance and customer teams at a subscription software company with a few hundred accounts. Each screen answers the question the last one raises: how much changed, who left, what happened to them and what to offer."],
    parts: [
      ["Three clicks from the total to a plan", "Lime came in, white went out. Every figure also carries a plus or minus, so nothing depends on color alone.", ["3 Movement"]],
      ["Eleven accounts left. Four of them over price", "Reasons are sized by the money they took. Every row says how the reason is known, so a best guess never looks like a fact.", ["4 Churn"]],
      ["Call before they leave", "December as a calendar you can read from across the room. Height is money. White is at risk, lime looks safe.", ["9 Renewals"]],
      ["Ready for the call", "The phone keeps only what helps in the next ten minutes: what was lost, why, and who to ring.", ["Phone Lock", "Phone November", "Phone Renewal"]],
    ],
    tests: ["Can someone find who caused a drop, without help?", "Do people trust a reason marked as a best guess?", "Is the calendar faster to read than a sorted list?"],
    screens: [...desk(["1 Landing", "Landing"], ["2 Connect", "Connect"], ["3 Movement", "Movement"], ["4 Churn", "Churn"], ["5 Account", "Account"], ["6 Win-back", "Win-back"], ["7 Retention", "Retention"], ["8 Accounts", "Accounts"], ["9 Renewals", "Renewals"], ["10 New alert", "New alert"], ["11 Alerts", "Alerts"], ["12 Report", "Report"]), ...phone(["Phone Lock", "Lock screen"], ["Phone November", "November"], ["Phone Churn", "Who left"], ["Phone Renewal", "Renewal"])],
  },
  {
    id: "perch", name: "Perch", kind: "Online chair shop", scope: "6 desktop and 10 phone screens",
    question: "Will this chair fit?", answer: "12 cm to spare",
    title: "Buy the chair that fits",
    lead: "Shoppers give the width of their space and their narrowest door. Perch shows only the chairs that will get in and sit well.",
    bg: "#d9d3c8", ink: "#141414", accent: "#1f6b45", on: "#ffffff", tag: "#1f6b45",
    font: "Urbanist", button: "Add to basket", colours: ["#141414", "#6b6b6b", "#f3f3f1", "#4b7156", "#b4552d"],
    part: "Product design and UI",
    problem: ["A chair is easy to love and hard to measure.", "I wanted to design a furniture shop where size is the first question, not a line at the bottom of the product page. The front door is the forgotten measurement, so every chair is checked against the door as well as the room."],
    parts: [
      ["Sizes first, chairs second", "The home screen asks one thing. After that, every list, product and basket already knows the space and the door.", ["1 Home", "2 Your sizes", "3 Chairs that fit"]],
      ["12 cm to spare", "The space check is the heart of Perch. It draws the chair inside your gap at true proportion, and says what is left over in one line.", ["4 Product", "6 Space check"]],
      ["The answer sits beside the price", "On the product page, the fit check is part of the decision. Space, door and stairs each get a plain result, and anything missing can be added on the spot.", ["desk 3 Product"]],
      ["From the basket to a chair in the room", "Delivery is a promise about people: who carries the chair, which room it ends up in and what they take away.", ["7 Basket", "8 Delivery", "10 Order placed"]],
    ],
    tests: ["Will people measure a door before they have seen a chair?", "Do they trust “12 cm to spare”?", "Can they measure a door correctly?"],
    screens: [...desk(["1 Home", "Home"], ["2 Chairs that fit", "Chairs that fit"], ["3 Product", "Product"], ["4 Basket", "Basket"], ["5 Checkout", "Checkout"], ["6 Order placed", "Order placed"]), ...phone(["1 Home", "Home"], ["2 Your sizes", "Your sizes"], ["3 Chairs that fit", "Chairs that fit"], ["4 Product", "Product"], ["5 Fabric", "Fabric"], ["6 Space check", "Space check"], ["7 Basket", "Basket"], ["8 Delivery", "Delivery"], ["9 Payment", "Payment"], ["10 Order placed", "Order placed"])],
  },
  {
    id: "bedside", name: "Bedside", kind: "Telehealth app", scope: "16 phone screens",
    question: "Who will I be talking to?", answer: "Dr. Amara Cole",
    title: "Meet the doctor before you book",
    lead: "A telehealth app where every doctor says hello on video before you choose one.",
    bg: "#ff5416", ink: "#17100b", accent: "#ff5416", on: "#17100b", tag: "#d63f06",
    font: "Figtree", button: "Say hello", colours: ["#17120e", "#c23a05", "#ff5416", "#ffc9b0", "#ffffff"],
    part: "Product design and UI",
    problem: ["Choosing a doctor online can feel like picking a stranger.", "Booking apps tend to list names, stars and prices. None of that says whether the doctor will listen, or whether you will follow what they say."],
    parts: [
      ["Say it out loud", "I designed for Walter, an invented 71-year-old. He speaks and the app writes. His own words then travel with the booking, so Amara hears them before the visit.", ["03 Say what is wrong", "05 Say hello"]],
      ["How a visit feels comes first", "The profile rates listening, clear words and no rush. Free times are outlined and taken ones are struck through, so color never carries the meaning alone.", ["06 Doctor profile", "07 Pick a time"]],
      ["Every word, on screen", "Captions start on. The words being said now are marked, and the four controls carry labels as well as icons.", ["11 Get ready", "12 Video visit"]],
      ["Large type changes the layout, too", "At the largest size, the home screen drops what Walter can find elsewhere and keeps three actions.", ["10 Home, visit today", "16 Home, largest text"]],
    ],
    tests: ["Does a short hello help someone decide?", "Do ratings of manner feel fair to doctors?", "Can a first-time user book by voice alone?"],
    screens: phone(["01 Welcome", "Welcome"], ["02 Make it easy on you", "Text size"], ["03 Say what is wrong", "Symptoms"], ["04 Find a doctor", "Find a doctor"], ["05 Say hello", "Video hello"], ["06 Doctor profile", "Profile"], ["07 Pick a time", "Pick a time"], ["08 Check and book", "Book"], ["09 Visit booked", "Booked"], ["10 Home, visit today", "Home"], ["11 Get ready", "Get ready"], ["12 Video visit", "Video visit"], ["13 What we agreed", "The plan"], ["14 Your visits", "Your visits"], ["15 Messages", "Messages"], ["16 Home, largest text", "Largest type"]),
  },
  {
    id: "longshade", name: "Longshade", kind: "Trip planner", scope: "6 website and 10 phone screens",
    question: "Where is the next fuel?", answer: "38 km ahead",
    title: "Drive it at your own pace",
    lead: "A planner for people who drive themselves around Namibia. A website to plan on, and an app that works when the signal goes.",
    bg: "#13294a", ink: "#ffffff", accent: "#cf4a17", on: "#ffffff", tag: "#cf4a17",
    font: "Instrument Sans", button: "Plan my drive", colours: ["#1a1412", "#13294a", "#cf4a17", "#c4d6dc", "#fbede5"],
    part: "Idea, interface, map art and prototype",
    problem: ["A five hour drive on paper can take all day on gravel.", "Many of Namibia’s main roads are gravel, fuel stops can be hours apart and phone signal drops out between towns. Most booking sites sell the nights and leave the road to you. Longshade starts from the road."],
    parts: [
      ["The land is the interface", "A list of towns hides the hard parts. A model of the land shows them: the climb off the coast, the empty middle, the long run north. It is built from public elevation data.", ["desk Planner"]],
      ["Drag a night, see the cost", "Nights are the unit people think in. Lift Spitzkoppe above Swakopmund and the row shows the extra driving first.", ["3 Route", "4 Plan the nights"]],
      ["Fuel sits in the day, not on a map", "Each day reads from top to bottom, the way the road does. The last pump before a long gap is a step you tick off.", ["9 Day 4", "10 Driving"]],
      ["Packed before you lose signal", "Maps, booking codes, fuel and water points download together. One screen says it is done.", ["8 Ready offline", "1 Welcome"]],
    ],
    tests: ["Do people trust the slower driving times?", "Is the driving screen readable at a glance?", "Does the lifted row make sense?"],
    screens: [...desk(["Home", "Home"], ["Route- Dunes to salt pans", "Route"], ["Planner", "Planner"], ["Stays", "Stays"], ["Wildlife- Etosha", "Wildlife"], ["Review and pay", "Review and pay"]), ...phone(["1 Welcome", "Welcome"], ["2 Explore", "Explore"], ["3 Route", "Route"], ["4 Plan the nights", "Plan the nights"], ["5 Stays", "Stays"], ["6 Stay detail", "Stay detail"], ["7 Review and pay", "Review and pay"], ["8 Ready offline", "Ready offline"], ["9 Day 4", "Day 4"], ["10 Driving", "Driving"])],
  },
];

// The eight cards of the opening film: [project, phone screen, how far down to crop (0 to 1)].
export const CARDS = [
  ["perch", "1 Home", 0], ["lull", "Lock screen", 0.12], ["bedside", "05 Say hello", 0.3], ["tidewater", "Phone Churn", 0.2],
  ["longshade", "1 Welcome", 0.75], ["lull", "Your cover", 0], ["bedside", "01 Welcome", 0.1], ["longshade", "10 Driving", 0.1],
];
