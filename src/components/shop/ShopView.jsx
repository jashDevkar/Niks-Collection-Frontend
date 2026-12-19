import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";

import { categories, countIn, getCategory, products } from "@/data/catalog";
import ProductGrid from "../product/ProductGrid.jsx";

const PRICE_BANDS = {
  any: { label: "Any price", test: () => true },
  under500: { label: "Under ₹500", test: (p) => p.price < 500 },
  "500to1000": { label: "₹500 to ₹1,000", test: (p) => p.price >= 500 && p.price <= 1000 },
  over1000: { label: "Over ₹1,000", test: (p) => p.price > 1000 },
};

const SORTS = {
  featured: { label: "Featured", fn: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.price - a.price },
};

export default function ShopView({ category, q, saved, sort = "featured", price = "any" }) {
  const navigate = useNavigate();
  const wishlist = useSelector((s) => s.shop.wishlist);
  const cat = getCategory(category);
  const query = (q || "").trim().toLowerCase();

  const buildHref = (patch) => {
    const next = { category, q, saved, sort, price, ...patch };
    const sp = new URLSearchParams();
    if (next.category) sp.set("category", next.category);
    if (next.q) sp.set("q", next.q);
    if (next.saved) sp.set("saved", "1");
    if (next.sort && next.sort !== "featured") sp.set("sort", next.sort);
    if (next.price && next.price !== "any") sp.set("price", next.price);
    const s = sp.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const list = products
    .filter((p) => !cat || p.category === cat.slug)
    .filter((p) => !saved || wishlist.includes(p.slug))
    .filter((p) => (PRICE_BANDS[price] ?? PRICE_BANDS.any).test(p))
    .filter(
      (p) =>
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        getCategory(p.category)?.name.toLowerCase().includes(query)
    )
    .sort((SORTS[sort] ?? SORTS.featured).fn);

  const title = saved ? "Saved pieces" : query ? `Results for “${q}”` : cat ? cat.name : "All pieces";
  const intro = saved
    ? "Pieces you've hearted. They stay here on this device."
    : cat
      ? cat.blurb
      : "Everything we make, from festive rakhis to hand-painted baby shower keepsakes.";

  const chip = (active) =>
    `shrink-0 rounded-full border px-4 py-2 text-[0.95rem] transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line hover:border-ink"
    }`;

  return (
    <>
      <div className="bg-surface">
        <div className="container-x py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
            <Link to="/" className="hover:text-brand">
              Home
            </Link>
            <span className="mx-2" aria-hidden="true">/</span>
            {cat || saved || query ? (
              <Link to="/shop" className="hover:text-brand">
                Shop
              </Link>
            ) : (
              <span aria-current="page">Shop</span>
            )}
          </nav>
          <h1 className="mt-4 text-[clamp(2.6rem,5vw,4rem)]">{title}</h1>
          <p className="mt-3 max-w-xl text-ink-soft">{intro}</p>
        </div>
      </div>

      <div className="container-x py-10 lg:py-14">
        <div className="flex flex-col gap-5 border-b border-line pb-6 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Collections" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <Link to={buildHref({ category: undefined, saved: undefined })} className={chip(!cat && !saved)}>
              All <span className="opacity-60">{products.length}</span>
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={buildHref({ category: c.slug, saved: undefined })}
                className={chip(cat?.slug === c.slug && !saved)}
                aria-current={cat?.slug === c.slug ? "page" : undefined}
              >
                {c.name} <span className="opacity-60">{countIn(c.slug)}</span>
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
              className="h-10 w-full rounded-full border border-line bg-white px-4 pr-8 sm:w-auto"
            >
              {Object.entries(PRICE_BANDS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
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
              className="h-10 w-full rounded-full border border-line bg-white px-4 pr-8 sm:w-auto"
            >
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mb-8 mt-5 text-sm text-ink-soft" aria-live="polite">
          {list.length} {list.length === 1 ? "piece" : "pieces"}
        </p>

        {list.length ? (
          <ProductGrid products={list} priorityCount={4} />
        ) : (
          <div className="max-w-md py-16">
            <p className="font-display text-3xl">
              {saved ? "Nothing saved yet." : "No pieces match these filters."}
            </p>
            <p className="mt-3 text-ink-soft">
              {saved
                ? "Tap the heart on any piece to keep it here."
                : "Try a different collection or price, or clear your search."}
            </p>
            <Link to="/shop" className="btn btn-primary mt-6">
              {saved ? "Browse the shop" : "Clear filters"}
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
