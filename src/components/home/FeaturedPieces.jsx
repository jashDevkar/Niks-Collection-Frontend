import { useState } from "react";
import { categories, products } from "@/data/catalog";
import ProductCard from "../product/ProductCard.jsx";
import ButtonLink from "../common/ButtonLink.jsx";
import Section from "../common/Section.jsx";
import SectionHeading from "../common/SectionHeading.jsx";
import Reveal from "../common/Reveal.jsx";

const tabs = [{ slug: "all", name: "All" }, ...categories];

// Featured products with collection tabs. Switching tabs re-deals the cards.
export default function FeaturedPieces({ title, intro, action, viewAll, limit = 8, tone }) {
  const [active, setActive] = useState("all");
  const list =
    active === "all"
      ? // Featured pieces first, then the rest, so the "All" tab fills whole rows.
        [...products.filter((p) => p.featured), ...products.filter((p) => !p.featured)].slice(0, limit)
      : products.filter((p) => p.category === active).slice(0, limit);

  return (
    <Section tone={tone} divider labelledBy="featured-heading">
      <div className="container-x">
        <SectionHeading id="featured-heading" title={title} intro={intro} action={action} />
        <Reveal
          role="tablist"
          aria-label="Filter by collection"
          className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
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
        <ul role="tabpanel" className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((p, i) => (
            <Reveal as="li" key={`${active}-${p.slug}`} delay={(i % 5) * 70}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </ul>
        {viewAll && (
          <div className="mt-9 flex justify-center">
            {active === "all" ? (
              <ButtonLink label={viewAll.label} href={viewAll.href} />
            ) : (
              <ButtonLink
                label={`View all ${tabs.find((t) => t.slug === active).name.toLowerCase()}`}
                href={`/shop?category=${active}`}
              />
            )}
          </div>
        )}
      </div>
    </Section>
  );
}
