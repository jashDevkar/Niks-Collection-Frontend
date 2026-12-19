import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";

import { categories, countIn } from "@/data/catalog";
import Section from "../common/Section.jsx";
import SectionHeading from "../common/SectionHeading.jsx";
import Reveal from "../common/Reveal.jsx";
import Carousel from "../common/Carousel.jsx";

// One collection: a portrait photo with its name over a soft dark fade at the bottom.
// Hover swaps to a second photo and brings up "Shop now".
function CollectionTile({ category: c }) {
  const count = countIn(c.slug);
  return (
    <Link
      to={`/shop?category=${c.slug}`}
      className="group relative block overflow-hidden rounded-xl bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      <img
        loading="lazy"
        decoding="async"
        src={c.image}
        alt=""
        width={600}
        height={800}
        className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      {c.hoverImage && (
        <img
          loading="lazy"
          decoding="async"
          src={c.hoverImage}
          alt=""
          width={600}
          height={800}
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
      )}

      {/* Fade so white text reads on any photo */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
        <p className="text-[0.82rem] text-white/80">
          {count} {count === 1 ? "piece" : "pieces"}
        </p>
        <div className="mt-0.5 flex items-end justify-between gap-3">
          <h3 className="font-sans text-[1.3rem] font-semibold leading-tight">{c.name}</h3>
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45"
          >
            <ArrowUpRight className="h-[1.1rem] w-[1.1rem]" />
          </span>
        </div>
        <div className="collection-blurb text-[0.88rem] leading-snug text-white/85">
          <p>{c.blurb}</p>
        </div>
      </div>
    </Link>
  );
}

// "Shop by collection": portrait photo tiles in an auto-sliding carousel.
export default function CollectionTiles({ title, intro, action, tone }) {
  return (
    <Section tone={tone} labelledBy="collections-heading">
      <div className="container-x">
        <SectionHeading id="collections-heading" title={title} intro={intro} action={action} />
        <Reveal>
          <Carousel label={title} slideClassName="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/4">
            {categories.map((c) => (
              <CollectionTile key={c.slug} category={c} />
            ))}
          </Carousel>
        </Reveal>
      </div>
    </Section>
  );
}
