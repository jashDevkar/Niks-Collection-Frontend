// Site-wide copy and contact details. Placeholder values are marked TODO.

export const WHATSAPP_NUMBER = "910000000000"; // TODO: real business number, country code first, no "+"
export const CONTACT_EMAIL = "hello@nikscollection.in"; // TODO
export const INSTAGRAM_URL = "https://instagram.com/"; // TODO

// Used by the cart's progress bar and the product page. Set to 0 to hide the free-shipping bar.
export const FREE_SHIPPING_FROM = 999;

// Rotates in the bar above the navbar.
export const announcements = [
  "Every piece is made to order in our home studio",
  "Custom names, colours and lettering on request",
  "New: hand-painted godh bharai keepsakes",
];

export const navLinks = [
  { name: "Rakhis", href: "/shop?category=rakhis" },
  { name: "Kids' rakhis", href: "/shop?category=kids-rakhis" },
  { name: "Bracelets", href: "/shop?category=bracelets" },
  { name: "Brooches", href: "/shop?category=brooches" },
  { name: "Baby shower", href: "/shop?category=baby-shower" },
];

export const whatsappLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
