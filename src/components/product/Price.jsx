import { discountPct, formatPrice } from "@/lib/format.js";

export default function Price({ product, size = "md" }) {
  const off = discountPct(product);
  const big = size === "lg";
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <span className={big ? "font-display text-[1.6rem] leading-none text-ink" : "font-semibold tabular-nums text-ink"}>
        {formatPrice(product.price)}
      </span>
      {product.mrp && (
        <>
          <s className={`text-ink-soft ${big ? "" : "text-sm"}`}>
            <span className="sr-only">was </span>
            {formatPrice(product.mrp)}
          </s>
          <span className={`font-semibold text-accent ${big ? "" : "text-sm"}`}>{off}% off</span>
        </>
      )}
    </p>
  );
}
