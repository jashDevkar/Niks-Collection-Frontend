import { useState } from "react";
import { categories, products } from "@/data/catalog";
import ProductCard from "../product/ProductCard.jsx";
import Section from "../common/Section.jsx";
import SectionHeading from "../common/SectionHeading.jsx";
import Reveal from "../common/Reveal.jsx";

const tabs = [{ slug: "all", name: "All" }, ...categories];

// Featured products with collection tabs. Switching tabs re-deals the cards.
export default function FeaturedPieces({ title, intro, action, limit = 8, tone }) {
  const [active, setActive] = useState("all");
  const list =
    active === "all"
      ? products.filter((p) => p.featured).slice(0, limit)
      : products.filter((p) => p.category === active).slice(0, limit);

  return (
    <Section tone={tone} divider labelledBy="featured-heading">
      <div className="container-x">
        <SectionHeading id="featured-heading" title={title} intro={intro} action={action} />
        <Reveal
          role="tablist"
          aria-label="Filter by collection"
          className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        >
          {tabs.map((t) => (
            <button
              key={t.slug}
              role="tab"
              aria-selected={active === t.slug}
              onClick={() => setActive(t.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[0.95rem] transition-colors duration-300 ${
                active === t.slug ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
              }`}
            >
              {t.name}
            </button>
          ))}
        </Reveal>
        <ul role="tabpanel" className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {list.map((p, i) => (
            <Reveal as="li" key={`${active}-${p.slug}`} delay={(i % 4) * 80}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
