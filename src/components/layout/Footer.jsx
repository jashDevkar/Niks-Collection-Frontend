import { Link } from "react-router";

import Wordmark from "./Wordmark.jsx";
import NewsletterForm from "./NewsletterForm.jsx";
import { useShopCategories } from "@/api/shop.js";
import { CONTACT_EMAIL, INSTAGRAM_URL, whatsappLink } from "@/data/site";

// The Shop column lists the collections on sale now (from the server), then "All pieces".
const shopColumn = (collections) => ({
  title: "Shop",
  links: [
    ...collections.map((c) => ({ label: c.name, href: `/shop?category=${c.slug}` })),
    { label: "All pieces", href: "/shop" },
  ],
});

const otherColumns = [
  {
    title: "Help",
    links: [
      { label: "Shipping & delivery", href: "/terms" },
      { label: "Exchanges", href: "/terms" },
      { label: "Custom orders", href: whatsappLink("Hi! I'd like to ask about a custom order."), external: true },
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "WhatsApp", href: whatsappLink("Hi Niks Collection!"), external: true },
      { label: "Instagram", href: INSTAGRAM_URL, external: true },
      { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, external: true },
    ],
  },
];

const YEAR = new Date().getFullYear();

export default function Footer() {
  const { data: collections = [] } = useShopCategories();
  const columns = [shopColumn(collections), ...otherColumns];
  return (
    <footer className="bg-ink text-white">
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Wordmark tone="light" />
          <p className="mt-5 text-white/70">
            Rakhis, bracelets, brooches and hand-painted keepsakes, made by hand for your hand.
          </p>
          <NewsletterForm />
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-sans text-sm font-semibold text-gold-light">{col.title}</h2>
              <ul className="mt-4 space-y-2.5 text-[0.95rem]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.external ? (
                      <a href={l.href} target="_blank" rel="noreferrer" className="text-white/75 hover:text-white">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.href} className="text-white/75 hover:text-white">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-6 text-sm text-white/55">
          <p>© {YEAR} Niks Collection. Handmade in India.</p>
          <Link to="/admin" className="hover:text-white">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
