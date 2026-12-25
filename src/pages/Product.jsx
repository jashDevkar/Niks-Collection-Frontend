import { Link, useParams } from "react-router";
import { Hand, Truck } from "lucide-react";

import { isProductId, useShopProduct } from "@/api/shop.js";
import { formatDays } from "@/lib/format.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import NotFound from "./NotFound.jsx";
import ProductGallery from "@/components/product/ProductGallery.jsx";
import ProductPurchase from "@/components/product/ProductPurchase.jsx";
import ProductGrid from "@/components/product/ProductGrid.jsx";
import Price from "@/components/product/Price.jsx";

const info = [
  {
    title: "Shipping & delivery",
    text: "Made to order, then shipped with tracking in 2–5 days within India. Free shipping on orders over ₹999. International shipping is quoted on WhatsApp.",
  },
  {
    title: "Exchanges",
    text: "Unused pieces can be exchanged within 7 days of delivery. Personalised and hand-painted pieces can't be exchanged unless they arrive damaged.",
  },
  {
    title: "Care",
    text: "Keep away from water, perfume and sanitiser. Store in the cloth pouch it came in so stones and pearls stay bright.",
  },
];

export default function ProductPage() {
  const { id } = useParams();
  const { data, isPending, isError, error, refetch } = useShopProduct(id);
  useDocumentTitle(data?.product.name);

  // Not an id at all (e.g. an old link), or the server says it's gone.
  if (!isProductId(id) || error?.status === 404) return <NotFound />;
  if (isError) {
    return (
      <div className="container-x max-w-xl py-28">
        <h1 className="text-[clamp(1.8rem,3vw,2.5rem)]">This piece didn&apos;t load.</h1>
        <p className="mt-4 text-ink-soft">Check your connection, then try again.</p>
        <button onClick={() => refetch()} className="btn btn-primary mt-8">
          Try again
        </button>
      </div>
    );
  }
  if (isPending) return <ProductSkeleton />;

  const { product, related } = data; // related: one row of five on large screens
  const category = product.category ?? { slug: "", name: "Shop" };
  const categoryHref = category.slug ? `/shop?category=${category.slug}` : "/shop";

  return (
    <>
      <div className="container-x pb-20 pt-8 lg:pb-28">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
          <Link to="/" className="hover:text-brand">
            Home
          </Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <Link to={categoryHref} className="hover:text-brand">
            {category.name}
          </Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span aria-current="page" className="text-ink">
            {product.name}
          </span>
        </nav>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <ProductGallery key={product.id} images={product.images} video={product.video} name={product.name} />

          <div>
            {product.badge && (
              <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-sm font-medium text-brand-deep">
                {product.badge}
              </span>
            )}
            <h1 className="mt-4 text-[clamp(1.8rem,3vw,2.5rem)]">{product.name}</h1>
            <div className="mt-6">
              <Price product={product} size="lg" />
              <p className="mt-1 text-sm text-ink-soft">Inclusive of all taxes</p>
            </div>

            <p className="mt-6 max-w-prose text-base leading-relaxed">{product.description}</p>
            <ul className="mt-5 space-y-1.5 text-ink-soft">
              {product.details.map((d) => (
                <li key={d} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  {d}
                </li>
              ))}
            </ul>

            <ProductPurchase product={product} />

            <ul className="mt-8 grid gap-3 rounded-xl bg-surface p-5 text-[0.95rem] sm:grid-cols-2">
              <li className="flex items-center gap-2.5">
                <Hand className="h-4 w-4 shrink-0 text-brand" /> Made to order in {formatDays(product.makeDays)}
              </li>
              <li className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-brand" /> Then ships in 2–5 days
              </li>
            </ul>

            <div className="mt-8 divide-y divide-line border-y border-line">
              {info.map((i) => (
                <details key={i.title} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-medium [&::-webkit-details-marker]:hidden">
                    {i.title}
                    <span aria-hidden="true" className="text-xl text-ink-soft transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-ink-soft">{i.text}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="border-t border-line py-12 lg:py-16">
          <div className="container-x">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-heading" className="text-[clamp(1.6rem,2.6vw,2.1rem)]">
                More {category.name.toLowerCase()}
              </h2>
              <Link to={categoryHref} className="link-underline font-medium">
                See all {category.name.toLowerCase()}
              </Link>
            </div>
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}

// The page's shape while the piece loads.
function ProductSkeleton() {
  return (
    <div className="container-x pb-20 pt-8 lg:pb-28" aria-busy="true" aria-label="Loading this piece">
      <div className="h-4 w-56 animate-pulse rounded bg-surface" />
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface" />
        <div aria-hidden="true">
          <div className="mt-4 h-9 w-4/5 animate-pulse rounded bg-surface" />
          <div className="mt-6 h-7 w-32 animate-pulse rounded bg-surface" />
          <div className="mt-8 space-y-2.5">
            <div className="h-4 w-full animate-pulse rounded bg-surface" />
            <div className="h-4 w-11/12 animate-pulse rounded bg-surface" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-surface" />
          </div>
          <div className="mt-8 h-12 w-full animate-pulse rounded-full bg-surface" />
        </div>
      </div>
    </div>
  );
}
