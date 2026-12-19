import { Link } from "react-router";

import { getCategory } from "@/data/catalog";
import Price from "./Price.jsx";
import WishlistButton from "./WishlistButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

export default function ProductCard({ product, priority = false }) {
  const href = `/product/${product.slug}`;
  const [first, second] = product.images;

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-xl bg-surface">
        <Link to={href} tabIndex={-1} aria-hidden="true" className="block">
          <img
            src={first}
            alt=""
            width={600}
            height={750}
            loading={priority ? "eager" : "lazy"}
            className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          {/* second photo fades in on hover */}
          {second && (
            <img loading="lazy" decoding="async"
              src={second}
              alt=""
              width={600}
              height={750}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>
        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-ink">
            {product.badge}
          </span>
        )}
        <WishlistButton
          slug={product.slug}
          name={product.name}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-ink transition-colors hover:text-brand"
        />
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[0.8rem] text-ink-soft">{getCategory(product.category)?.name}</p>
          <h3 className="font-sans text-[1rem] font-medium leading-snug">
            <Link to={href} className="hover:text-brand">
              {product.name}
            </Link>
          </h3>
          <div className="mt-1.5">
            <Price product={product} />
          </div>
        </div>
        <AddToCartButton slug={product.slug} name={product.name} compact />
      </div>
    </article>
  );
}
