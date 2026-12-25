import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";

import { SHOP_PAGE_SIZE, isProductId, useShopCategories, useShopProducts } from "@/api/shop.js";
import Pagination from "../common/Pagination.jsx";
import ProductGrid, { ProductGridSkeleton } from "../product/ProductGrid.jsx";

// The server filters and sorts; these are the choices it understands.
const PRICE_BANDS = {
  any: "Any price",
  under500: "Under ₹500",
  "500to1000": "₹500 to ₹1,000",
  over1000: "Over ₹1,000",
};

const SORTS = {
  featured: "Featured",
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
};

const pick = (value, options, fallback) => (value && value in options ? value : fallback);

export default function ShopView({ category, q, saved, sort, price, page = 1 }) {
  const navigate = useNavigate();
  const wishlist = useSelector((s) => s.shop.wishlist);
  const savedIds = wishlist.filter(isProductId);
  const topRef = useRef(null);

  sort = pick(sort, SORTS, "featured");
  price = pick(price, PRICE_BANDS, "any");
  const query = (q || "").trim();

  const categoriesQuery = useShopCategories();
  const collections = categoriesQuery.data ?? [];
  const totalLive = collections.reduce((n, c) => n + c.productCount, 0);

  const nothingSaved = saved && savedIds.length === 0;
  const { data, isPending, isError, isPlaceholderData, refetch } = useShopProducts(
    {
      page,
      limit: SHOP_PAGE_SIZE,
      category,
      q: query || undefined,
      sort,
      price,
      ids: saved ? savedIds.join(",") : undefined,
    },
    { enabled: !nothingSaved }
  );
  const products = data?.products ?? [];
  const pagination = data?.pagination;
  // The collection named in the address: from the products reply, or from the collection list while it loads.
  const cat = data?.category ?? collections.find((c) => c.slug === category) ?? null;

  const buildHref = (patch) => {
    // Changing any filter starts again from page 1.
    const next = { category, q, saved, sort, price, page: undefined, ...patch };
    const sp = new URLSearchParams();
    if (next.category) sp.set("category", next.category);
    if (next.q) sp.set("q", next.q);
    if (next.saved) sp.set("saved", "1");
    if (next.sort && next.sort !== "featured") sp.set("sort", next.sort);
    if (next.price && next.price !== "any") sp.set("price", next.price);
    if (next.page > 1) sp.set("page", String(next.page));
    const s = sp.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  // A page past the end (products were hidden, or an old link): go to the last page there is.
  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      navigate(buildHref({ page: pagination.totalPages }), { replace: true });
    }
  });

  const goToPage = (next) => {
    navigate(buildHref({ page: next }));
    topRef.current?.scrollIntoView({ block: "start" });
  };

  const title = saved ? "Saved pieces" : query ? `Results for “${query}”` : cat ? cat.name : "All pieces";
  const intro = saved
    ? "Pieces you've hearted. They stay here on this device."
    : cat
      ? cat.description
      : "Everything we make, from festive rakhis to hand-painted baby shower keepsakes.";

  const chip = (active) =>
    `shrink-0 rounded-full border px-4 py-2 text-[0.95rem] transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
    }`;

  const total = nothingSaved ? 0 : pagination?.total;
  const unknownCategory = category && data && !data.category;

  return (
    <>
      <div className="bg-surface">
        <div className="container-x py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <Link to="/" className="hover:text-brand">
              Home
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            {category || saved || query ? (
              <Link to="/shop" className="hover:text-brand">
                Shop
              </Link>
            ) : (
              <span aria-current="page">Shop</span>
            )}
          </nav>
          <h1 className="mt-4 text-[clamp(2rem,3.8vw,3rem)]">{title}</h1>
          {intro && <p className="mt-3 max-w-xl text-ink-soft">{intro}</p>}
        </div>
      </div>

      <div ref={topRef} className="container-x scroll-mt-24 py-10 lg:py-14">
        <div className="flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Collections" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <Link
              to={buildHref({ category: undefined, saved: undefined })}
              className={chip(!category && !saved)}
              aria-current={!category && !saved ? "page" : undefined}
            >
              All {categoriesQuery.isSuccess && <span className="opacity-60">{totalLive}</span>}
            </Link>
            {collections.map((c) => (
              <Link
                key={c.slug}
                to={buildHref({ category: c.slug, saved: undefined })}
                className={chip(category === c.slug && !saved)}
                aria-current={category === c.slug && !saved ? "page" : undefined}
              >
                {c.name} <span className="opacity-60">{c.productCount}</span>
              </Link>
            ))}
          </nav>

          <div className="grid grid-cols-2 gap-3 text-[0.95rem] sm:flex sm:items-center">
            <label className="sr-only" htmlFor="price">
              Price
            </label>
            <select
              id="price"
              value={price}
              onChange={(e) => navigate(buildHref({ price: e.target.value }), { replace: true })}
              className="h-10 w-full rounded-full border border-line bg-white px-4 sm:w-auto"
            >
              {Object.entries(PRICE_BANDS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="sort">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => navigate(buildHref({ sort: e.target.value }), { replace: true })}
              className="h-10 w-full rounded-full border border-line bg-white px-4 sm:w-auto"
            >
              {Object.entries(SORTS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mb-8 mt-5 h-5 text-sm text-ink-soft" aria-live="polite">
          {total !== undefined && `${total} ${total === 1 ? "piece" : "pieces"}`}
        </p>

        {isError && !data ? (
          <div className="max-w-md py-16">
            <p className="font-display text-2xl">The shop didn&apos;t load.</p>
            <p className="mt-3 text-ink-soft">Check your connection, then try again.</p>
            <button onClick={() => refetch()} className="btn btn-primary mt-6">
              Try again
            </button>
          </div>
        ) : isPending && !nothingSaved ? (
          <ProductGridSkeleton count={10} />
        ) : products.length ? (
          <div className={`transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`} aria-busy={isPlaceholderData}>
            <ProductGrid products={products} priorityCount={4} />
            {pagination.totalPages > 1 && (
              <Pagination
                pagination={pagination}
                onPageChange={goToPage}
                noun={["piece", "pieces"]}
                busy={isPlaceholderData}
                className="mt-12"
              />
            )}
          </div>
        ) : (
          <div className="max-w-md py-16">
            <p className="font-display text-2xl">
              {saved
                ? "Nothing saved yet."
                : unknownCategory
                  ? "We couldn't find that collection."
                  : "No pieces match these filters."}
            </p>
            <p className="mt-3 text-ink-soft">
              {saved
                ? "Tap the heart on any piece to keep it here."
                : unknownCategory
                  ? "It may have been renamed. Pick a collection above."
                  : "Try a different collection or price, or clear your search."}
            </p>
            <Link to="/shop" className="btn btn-primary mt-6">
              {saved || unknownCategory ? "Browse the shop" : "Clear filters"}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
