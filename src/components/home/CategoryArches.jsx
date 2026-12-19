import { Link } from "react-router";

import { categories, countIn } from "@/data/catalog";
import Section from "../common/Section.jsx";
import SectionHeading from "../common/SectionHeading.jsx";
import Reveal from "../common/Reveal.jsx";

// Collections as a row of jharokha arches. Hovering swaps to a second photo.
export default function CategoryArches({ title, intro, action, tone }) {
  return (
    <Section tone={tone} labelledBy="collections-heading">
      <div className="container-x">
        <SectionHeading id="collections-heading" title={title} intro={intro} action={action} />
      </div>
      <ul className="no-scrollbar container-x flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:gap-6 lg:grid lg:grid-cols-5 lg:overflow-visible">
        {categories.map((c, i) => (
          <Reveal
            as="li"
            key={c.slug}
            delay={i * 90}
            className="w-[62vw] max-w-[260px] shrink-0 snap-start sm:w-[38vw] lg:w-auto lg:max-w-none"
          >
            <Link to={`/shop?category=${c.slug}`} className="group block">
              <div className="arch arch-frame overflow-hidden bg-surface p-1.5 ring-1 ring-gold/50">
                <div className="arch relative overflow-hidden">
                  <img loading="lazy" decoding="async"
                    src={c.image}
                    alt=""
                    width={500}
                    height={680}
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                  />
                  {c.hoverImage && (
                    <img loading="lazy" decoding="async"
                      src={c.hoverImage}
                      alt=""
                      width={500}
                      height={680}
                      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                  )}
                </div>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="text-[1.6rem] transition-colors group-hover:text-brand">{c.name}</h3>
                <span className="text-sm text-ink-soft">{countIn(c.slug)} pieces</span>
              </div>
              <p className="mt-1 text-[0.95rem] leading-snug text-ink-soft">{c.blurb}</p>
            </Link>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
