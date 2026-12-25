import ProductCard from "./ProductCard.jsx";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

export default function ProductGrid({ products, priorityCount = 0 }) {
  return (
    <ul className={GRID}>
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < priorityCount} />
        </li>
      ))}
    </ul>
  );
}

// Grey tiles in the shape of product cards, while products load.
export function ProductGridSkeleton({ count = 10 }) {
  return (
    <ul className={GRID} aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} aria-hidden="true">
          <div className="aspect-[4/5] animate-pulse rounded-xl bg-surface" />
          <div className="mt-3 h-3 w-1/3 animate-pulse rounded bg-surface" />
          <div className="mt-2 h-4 w-4/5 animate-pulse rounded bg-surface" />
          <div className="mt-2 h-4 w-1/4 animate-pulse rounded bg-surface" />
        </li>
      ))}
    </ul>
  );
}
