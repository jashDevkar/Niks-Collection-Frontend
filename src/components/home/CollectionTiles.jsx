import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";

import { categories as sampleCategories, countIn } from "@/data/catalog";
import { useShopCategories } from "@/api/shop.js";
import { imageUrl } from "@/lib/media.js";
import Section from "../common/Section.jsx";
import SectionHeading from "../common/SectionHeading.jsx";
import Reveal from "../common/Reveal.jsx";
import Carousel from "../common/Carousel.jsx";

const TILE = { width: 600, height: 800 };

// Server categories and the built-in sample ones, in the shape a tile needs.
const fromServer = (c) => ({
  slug: c.slug,
  name: c.name,
  blurb: c.description,
  image: c.image && imageUrl(c.image, TILE),
  hoverImage: c.hoverImage && imageUrl(c.hoverImage, TILE),
  count: c.productCount,
});
const fromSample = (c) => ({ ...c, count: countIn(c.slug) });

// One collection: a portrait photo with its name over a soft dark fade at the bottom.
// Hover swaps to a second photo and brings up "Shop now".
function CollectionTile({ category: c }) {
  const { count } = c;
  // A photo that won't load (e.g. removed from Cloudinary) falls back to the plain panel.
  const [broken, setBroken] = useState(false);
  const photo = broken ? null : c.image;
  return (
    <Link
      to={`/shop?category=${c.slug}`}
      className="group relative block overflow-hidden rounded-xl bg-surface focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
    >
      {photo ? (
        <img
          loading="lazy"
          decoding="async"
          onError={() => setBroken(true)}
          src={photo}
          alt=""
          width={600}
          height={800}
          className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        // No photo yet: a soft brand panel, so the name still reads well on it.
        <div aria-hidden="true" className="aspect-[3/4] w-full bg-gradient-to-br from-brand-soft via-surface to-brand/40" />
      )}
      {photo && c.hoverImage && (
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
          <h3 className="font-sans text-[1.125rem] font-semibold leading-tight">{c.name}</h3>
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45"
          >
            <ArrowUpRight className="h-[1.1rem] w-[1.1rem]" />
          </span>
        </div>
        {c.blurb && (
          <div className="collection-blurb text-[0.88rem] leading-snug text-white/85">
            <p>{c.blurb}</p>
          </div>
        )}
      </div>
    </Link>
  );
}

function SkeletonTiles() {
  return (
    <div className="flex gap-4 overflow-hidden" aria-busy="true" aria-label="Loading collections">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="aspect-[3/4] shrink-0 basis-[72%] animate-pulse rounded-xl bg-surface sm:basis-[42%] md:basis-1/3 lg:basis-1/4" />
      ))}
    </div>
  );
}

// "Shop by collection": portrait photo tiles in an auto-sliding carousel.
// The collections come from the server (photos set in the admin). If the server can't be reached,
// the built-in sample collections show instead, like the rest of the shop pages for now.
export default function CollectionTiles({ title, intro, action, tone }) {
  const query = useShopCategories();
  const tiles = query.isError ? sampleCategories.map(fromSample) : (query.data ?? []).map(fromServer);
  if (query.isSuccess && !tiles.length) return null; // nothing in the shop yet

  return (
    <Section tone={tone} labelledBy="collections-heading">
      <div className="container-x">
        <SectionHeading id="collections-heading" title={title} intro={intro} action={action} />
        <Reveal>
          {query.isPending ? (
            <SkeletonTiles />
          ) : (
            <Carousel label={title} slideClassName="basis-[72%] sm:basis-[42%] md:basis-1/3 lg:basis-1/4">
              {tiles.map((c) => (
                <CollectionTile key={c.slug} category={c} />
              ))}
            </Carousel>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
