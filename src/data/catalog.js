// Placeholder catalogue used while the store server is offline.
// Every image is a crop of a real Niks Collection photo in /public.
// Swap this module for API calls once the backend serves products.

const P = "/images/products";

export const categories = [
  {
    slug: "rakhis",
    name: "Rakhis",
    blurb: "Kundan, pearl and rudraksha rakhis, strung by hand on silk thread.",
    image: `${P}/om-pearl-rakhi.jpg`,
    hoverImage: `${P}/ganesha-rakhi-pair.jpg`,
  },
  {
    slug: "kids-rakhis",
    name: "Kids' rakhis",
    blurb: "Bright bead rakhis with soft cords and no sharp edges.",
    image: `${P}/kids-rakhi-set.jpg`,
    hoverImage: `${P}/cupcake-kitty-rakhi.jpg`,
  },
  {
    slug: "bracelets",
    name: "Bracelets",
    blurb: "Everyday evil-eye and charm bracelets on adjustable cord.",
    image: `${P}/evil-eye-pair.jpg`,
    hoverImage: `${P}/evil-eye-sky.jpg`,
  },
  {
    slug: "brooches",
    name: "Brooches",
    blurb: "Peacock-feather and rose brooches for sherwanis, sarees and stoles.",
    image: `${P}/peacock-rose-brooch.jpg`,
    hoverImage: `${P}/peacock-carnation-brooch.jpg`,
  },
  {
    slug: "baby-shower",
    name: "Baby shower",
    blurb: "Hand-painted godh bharai decor, keepsakes and family badges.",
    image: `${P}/krishna-yashoda-painting.jpg`,
    hoverImage: `${P}/to-be-badges.jpg`,
  },
];

export const products = [
  {
    slug: "om-pearl-rakhi",
    name: "Om pearl kundan rakhi",
    category: "rakhis",
    price: 349,
    mrp: 449,
    badge: "Favourite",
    images: [`${P}/om-pearl-rakhi.jpg`, `${P}/om-rakhi-pair.jpg`],
    description:
      "A mother-of-pearl Om centre ringed with stones, flanked by red meenakari petals and pearl drops, on a twisted red-and-gold silk thread.",
    details: ["Mother-of-pearl centre, kundan stones", "Silk thread, ties to any wrist", "Comes with roli, chawal and a card"],
    makeDays: 3,
  },
  {
    slug: "om-pearl-lumba",
    name: "Om pearl lumba for bhabhi",
    category: "rakhis",
    price: 549,
    mrp: 649,
    images: [`${P}/om-pearl-lumba.jpg`, `${P}/om-rakhi-pair.jpg`],
    description:
      "The matching lumba to our Om rakhi: a double strand of pearls on a gold-tone chain with a hanging crystal latkan.",
    details: ["Double pearl strand", "Lobster clasp with extender chain", "Latkan with glass crystal"],
    makeDays: 4,
  },
  {
    slug: "om-bhaiya-bhabhi-set",
    featured: true,
    name: "Om bhaiya-bhabhi rakhi set",
    category: "rakhis",
    price: 799,
    mrp: 1098,
    badge: "Save ₹299",
    images: [`${P}/om-rakhi-pair.jpg`, `${P}/om-pearl-rakhi.jpg`, `${P}/om-pearl-lumba.jpg`],
    description: "The Om pearl rakhi and its matching lumba, packed together in one gift pouch.",
    details: ["1 rakhi + 1 lumba", "Gift pouch with roli and chawal", "Handwritten card on request"],
    makeDays: 4,
  },
  {
    slug: "ganesha-meenakari-rakhi",
    featured: true,
    name: "Ganesha meenakari rakhi",
    category: "rakhis",
    price: 399,
    mrp: 499,
    badge: "New",
    images: [`${P}/ganesha-rakhi.jpg`, `${P}/ganesha-rakhi-pair.jpg`],
    description:
      "A gold Ganesha on a sky-blue enamel tile, framed in seed pearls and ruby meenakari, with cobalt and crystal beads.",
    details: ["Enamel tile, seed-pearl frame", "Braided blue cotton thread", "Comes with roli, chawal and a card"],
    makeDays: 3,
  },
  {
    slug: "ganesha-rakhi-pair",
    name: "Ganesha rakhi pair",
    category: "rakhis",
    price: 699,
    mrp: 898,
    images: [`${P}/ganesha-rakhi-pair.jpg`, `${P}/ganesha-rakhi.jpg`],
    description: "Two Ganesha meenakari rakhis, one on braided blue thread and one on a pearl strand.",
    details: ["2 rakhis", "One thread, one pearl strand", "Gift pouch included"],
    makeDays: 3,
  },
  {
    slug: "rudraksha-trishul-rakhi",
    featured: true,
    name: "Rudraksha trishul rakhi",
    category: "rakhis",
    price: 299,
    mrp: 399,
    images: [`${P}/rudraksha-rakhi.jpg`, `${P}/rudraksha-rakhi-pair.jpg`],
    description: "A trishul-and-damru centre on deep red enamel, with real rudraksha beads and a pearl border.",
    details: ["Real rudraksha beads", "Red silk thread", "Comes with roli, chawal and a card"],
    makeDays: 3,
  },
  {
    slug: "kids-kitty-rakhi-set",
    featured: true,
    name: "Kitty & friends kids' rakhi set",
    category: "kids-rakhis",
    price: 499,
    mrp: 640,
    badge: "Favourite",
    images: [`${P}/kids-rakhi-set.jpg`, `${P}/kitty-bead-rakhi.jpg`, `${P}/cupcake-kitty-rakhi.jpg`],
    description: "Five pastel bead rakhis with cartoon charms, on soft elastic cord that slips on and off small wrists.",
    details: ["Set of 5 rakhis", "Smooth acrylic beads, no sharp edges", "Stretch cord fits ages 2–10"],
    makeDays: 2,
  },
  {
    slug: "kitty-bead-rakhi",
    name: "Kitty bead rakhi",
    category: "kids-rakhis",
    price: 149,
    images: [`${P}/kitty-bead-rakhi.jpg`, `${P}/kids-rakhi-set.jpg`],
    description: "A single kitty-charm rakhi with candy-coloured beads, on soft stretch cord.",
    details: ["Smooth acrylic beads", "Stretch cord fits ages 2–10"],
    makeDays: 2,
  },
  {
    slug: "cupcake-kitty-rakhi",
    name: "Cupcake kitty rakhi",
    category: "kids-rakhis",
    price: 149,
    badge: "New",
    images: [`${P}/cupcake-kitty-rakhi.jpg`, `${P}/kids-rakhi-set.jpg`],
    description: "A pink cupcake-kitty charm between pastel beads, on soft stretch cord.",
    details: ["Smooth acrylic beads", "Stretch cord fits ages 2–10"],
    makeDays: 2,
  },
  {
    slug: "evil-eye-heart-bracelet",
    featured: true,
    name: "Evil eye heart bracelet",
    category: "bracelets",
    price: 449,
    mrp: 549,
    images: [`${P}/evil-eye-sky.jpg`, `${P}/evil-eye-pair.jpg`],
    description: "A sky-blue enamel heart with an evil-eye centre, set between gold-tone tubes on braided cord.",
    details: ["Enamel heart charm", "Adjustable sliding knot", "Water-resistant cord"],
    makeDays: 2,
  },
  {
    slug: "evil-eye-bracelet-pair",
    name: "Evil eye bracelet pair",
    category: "bracelets",
    price: 799,
    mrp: 898,
    badge: "Gift pick",
    images: [`${P}/evil-eye-pair.jpg`, `${P}/evil-eye-sky.jpg`],
    description: "One sky-blue and one blush heart bracelet. Keep one, give one.",
    details: ["2 bracelets", "Adjustable sliding knot", "Gift pouch included"],
    makeDays: 2,
  },
  {
    slug: "peacock-rose-brooch",
    featured: true,
    name: "Peacock rose brooch",
    category: "brooches",
    price: 599,
    mrp: 699,
    images: [`${P}/peacock-rose-brooch.jpg`, `${P}/peacock-brooch-pair.jpg`],
    description: "A velvet red rose with a natural peacock feather, gold leaves and a pearl drop. Made for the groom's side.",
    details: ["Natural peacock feather", "Velvet rose, gold-tone leaves", "Safety-pin back"],
    makeDays: 4,
  },
  {
    slug: "peacock-carnation-brooch",
    name: "Peacock carnation brooch",
    category: "brooches",
    price: 549,
    images: [`${P}/peacock-carnation-brooch.jpg`, `${P}/peacock-brooch-pair.jpg`],
    description: "A ruffled red carnation with a peacock eye, pearl buds and a beaded tassel.",
    details: ["Natural peacock feather", "Beaded tassel", "Safety-pin back"],
    makeDays: 4,
  },
  {
    slug: "to-be-badge-set",
    featured: true,
    name: "Family “to be” badge set",
    category: "baby-shower",
    price: 1299,
    mrp: 1499,
    badge: "Made to order",
    images: [`${P}/to-be-badges.jpg`, `${P}/to-be-badge-closeup.jpg`],
    description:
      "Ten hand-lettered badges (Dadi, Nani, Masi, Mama and more) on peacock-blue discs with gold lace and real peacock feathers.",
    details: ["Set of 10, names of your choice", "Hindi, Gujarati or English lettering", "Pin back on each badge"],
    makeDays: 5,
  },
  {
    slug: "krishna-yashoda-painting",
    featured: true,
    name: "Krishna & Yashoda hand-painted hanging",
    category: "baby-shower",
    price: 2499,
    badge: "Made to order",
    images: [`${P}/krishna-yashoda-painting.jpg`, `${P}/krishna-yashoda-closeup.jpg`],
    description:
      "Baby Krishna with Yashoda maa, painted by hand on cloth and edged with gold sequin lace. A backdrop that becomes a nursery keepsake.",
    details: ["Fabric paint on cotton", "Gold sequin lace border", "Approx. 45 × 60 cm"],
    makeDays: 7,
  },
  {
    slug: "shiv-parvati-painting",
    name: "Shiv–Parvati hand-painted tray cover",
    category: "baby-shower",
    price: 1899,
    images: [`${P}/shiv-parvati-painting.jpg`, `${P}/shiv-parvati-closeup.jpg`],
    description: "Little Shiv and Parvati painted under a “नमो नमः” blessing, for the godh bharai thaal.",
    details: ["Fabric paint on satin", "Custom blessing text", "Fits a 14-inch thaal"],
    makeDays: 6,
  },
];

export const getCategory = (slug) => categories.find((c) => c.slug === slug);
export const getProduct = (slug) => products.find((p) => p.slug === slug);
export const productsIn = (slug) => products.filter((p) => p.category === slug);
export const countIn = (slug) => productsIn(slug).length;

export const formatPrice = (n) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

// "1 day", "3 days"
export const formatDays = (n) => `${n} ${n === 1 ? "day" : "days"}`;

export const discountPct = (p) => (p.mrp ? Math.round((1 - p.price / p.mrp) * 100) : 0);
