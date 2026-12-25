import { Link } from "react-router";
import { Hand } from "lucide-react";

import { formatDays } from "@/lib/format.js";
import { imageUrl } from "@/lib/media.js";
import Price from "./Price.jsx";
import WishlistButton from "./WishlistButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

// Shop-style product tile: the photo carries it, details sit quietly underneath.
// Desktop: "Add to cart" slides up over the photo on hover (or keyboard focus).
// Touch screens have no hover, so they get a small round add button on the photo instead.
// The whole tile links to the product; the heart and add buttons sit above that link.
export default function ProductCard({ product, priority = false }) {
  const href = `/product/${product.id}`;
  const [first, second] = product.images.map((src) => imageUrl(src, { width: 600, height: 750 }));

  return (
    <article className="product-tile group relative">
      <div className="relative overflow-hidden rounded-xl bg-surface">
        {first ? (
        <img
          src={first}
          alt=""
          width={600}
          height={750}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
        />
        ) : (
          // No photo yet: a soft panel in the same shape.
          <div aria-hidden="true" className="aspect-[4/5] w-full bg-gradient-to-br from-brand-soft via-surface to-brand/30" />
        )}
        {/* second photo fades in on hover */}
        {second && (
          <img
            loading="lazy"
            decoding="async"
            src={second}
            alt=""
            width={600}
            height={750}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {product.badge && (
          <span className="pointer-events-none absolute left-2 top-2 rounded-[5px] bg-white px-2 py-[3px] text-[0.72rem] font-semibold leading-none text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]">
            {product.badge}
          </span>
        )}
        <WishlistButton
          id={product.id}
          name={product.name}
          className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-colors hover:text-brand"
        />

        <div className="tile-quickadd absolute inset-x-2 bottom-2 z-10">
          <AddToCartButton id={product.id} name={product.name} variant="tile" />
        </div>
        <div className="tile-quickadd-touch absolute bottom-2 right-2 z-10">
          <AddToCartButton id={product.id} name={product.name} variant="icon" />
        </div>
      </div>

      <div className="mt-3 px-0.5">
        <p className="text-[0.78rem] text-ink-soft">{product.category?.name}</p>
        <h3 className="mt-0.5 line-clamp-2 font-sans text-[0.97rem] font-medium leading-snug text-ink">
          {/* Stretched link: its ::after covers the whole tile. */}
          <Link to={href} className="after:absolute after:inset-0 after:z-0 after:content-[''] focus-visible:outline-none group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <div className="mt-1.5">
          <Price product={product} />
        </div>
        {product.makeDays && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[0.8rem] text-ink-soft">
            <Hand className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
            Ready in {formatDays(product.makeDays)}
          </p>
        )}
      </div>
    </article>
  );
}
