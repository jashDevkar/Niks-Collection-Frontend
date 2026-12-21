// The home page is built from this list, top to bottom.
// Reorder, remove or duplicate entries to change the page; each `type` maps to a
// component in src/components/home/index.js, and the rest of the entry is its props.

const H = "/images/hero";
const P = "/images/products";

export const homeSections = [
  {
    type: "hero",
    headline: "Made by hand, for your hand.",
    body: "Rakhis, bracelets, brooches and hand-painted baby shower pieces. Each one is strung, set or painted to order in our home studio.",
    note: "Made to order in 2–7 days",
    actions: [
      { label: "Shop rakhis", href: "/shop?category=rakhis", variant: "hero" },
      { label: "Browse baby shower", href: "/shop?category=baby-shower", variant: "hero-outline" },
    ],
    // Medallions hanging from the thread. `t` is the position along the thread (0–1),
    // `size` and `drop` are in stage units (stage = 600 wide). Each cycles through its images.
    medallions: [
      {
        t: 0.1, size: 118, drop: 236,
        images: [
          { src: `${H}/ganesha.jpg`, alt: "Ganesha meenakari rakhi" },
          { src: `${H}/rudraksha.jpg`, alt: "Rudraksha trishul rakhi" },
        ],
      },
      {
        t: 0.38, size: 214, drop: 38,
        images: [
          { src: `${H}/om.jpg`, alt: "Om pearl kundan rakhi" },
          { src: `${H}/krishna.jpg`, alt: "Hand-painted baby Krishna" },
        ],
      },
      {
        t: 0.66, size: 150, drop: 196,
        images: [
          { src: `${H}/peacock.jpg`, alt: "Peacock rose brooch" },
          { src: `${H}/badge.jpg`, alt: "Hand-lettered family badge" },
          { src: `${H}/carnation.jpg`, alt: "Peacock carnation brooch" },
        ],
      },
      {
        t: 0.86, size: 168, drop: 26,
        images: [
          { src: `${H}/evil-eye.jpg`, alt: "Evil eye heart bracelet" },
          { src: `${H}/kitty.jpg`, alt: "Kitty bead kids' rakhi" },
          { src: `${H}/parvati.jpg`, alt: "Hand-painted little Parvati" },
        ],
      },
    ],
  },

  {
    type: "ribbon",
    items: ["Rakhis", "Kids' rakhis", "Bracelets", "Brooches", "Baby shower", "Custom lettering", "Hand-painted keepsakes"],
  },

  {
    type: "collections",
    title: "Shop by collection",
    intro: "Five things we make, each by hand and in small batches.",
    action: { label: "See all pieces", href: "/shop" },
  },

  {
    type: "featured",
    title: "Featured pieces",
    intro: "A few favourites from each collection.",
    // Button under the grid. With a collection tab picked it reads "View all <collection>".
    viewAll: { label: "View all products", href: "/shop" },
    limit: 10, // two rows of five on large screens
  },

  {
    type: "process",
    title: "How your order is made",
    steps: [
      { title: "You choose a design", text: "Pick a piece from the shop, or send us a photo of what you have in mind." },
      { title: "We make it by hand", text: "Each piece is strung, painted or set in our studio in 2–7 days." },
      { title: "It arrives gift-ready", text: "Packed in a cloth pouch with a handwritten card." },
    ],
  },

  {
    type: "feature",
    tone: "feature",
    title: "Hand-painted for your godh bharai",
    body: "Names, blessings and little Krishnas, painted to order on cloth hangings, thaal covers and family badges. Tell us your theme and we'll send a sketch before we start painting.",
    actions: [
      {
        label: "Request a custom design",
        whatsapp: "Hi! I'd like a custom hand-painted piece for a baby shower.",
        variant: "light",
      },
      { label: "Shop baby shower", href: "/shop?category=baby-shower", variant: "outline" },
    ],
    images: [
      { src: `${P}/krishna-yashoda-painting.jpg`, alt: "Hand-painted baby Krishna with Yashoda on cloth, edged in gold sequin lace" },
      { src: `${P}/shiv-parvati-closeup.jpg`, alt: "Hand-painted little Shiv and Parvati" },
      { src: `${P}/to-be-badge-closeup.jpg`, alt: "Peacock-blue family badges lettered Masi to be and Mama to be" },
    ],
  },
];
