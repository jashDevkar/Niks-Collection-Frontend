import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import AddToCartButton from "./AddToCartButton.jsx";
import WishlistButton from "./WishlistButton.jsx";
import { whatsappLink } from "@/data/site";

export default function ProductPurchase({ product }) {
  const [qty, setQty] = useState(1);

  return (
    <div className="mt-8 space-y-3">
      <div className="flex gap-3">
        <div className="flex h-12 items-center rounded-full border border-line">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="grid h-12 w-11 place-items-center rounded-full hover:bg-surface"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-7 text-center tabular-nums" aria-live="polite" aria-label={`Quantity ${qty}`}>
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(20, q + 1))}
            aria-label="Increase quantity"
            className="grid h-12 w-11 place-items-center rounded-full hover:bg-surface"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1">
          <AddToCartButton slug={product.slug} name={product.name} qty={qty} openCart />
        </div>
      </div>
      <div className="flex gap-3">
        <WishlistButton
          slug={product.slug}
          name={product.name}
          withLabel
          className="btn btn-quiet flex-1 whitespace-nowrap px-3 text-[0.95rem]"
        />
        <a
          href={whatsappLink(`Hi! I have a question about the ${product.name}.`)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-quiet flex-1 whitespace-nowrap px-3 text-[0.95rem]"
        >
          Ask on WhatsApp
        </a>
      </div>
    </div>
  );
}
