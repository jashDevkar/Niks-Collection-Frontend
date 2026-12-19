import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { addToCart, setCartOpen } from "@/store/shopSlice.js";

// variant "tile": bar over a product photo; "icon": round button on a photo (touch); default: the large pill on product pages.
export default function AddToCartButton({ slug, name, qty = 1, variant = "default", openCart = false }) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  const add = () => {
    dispatch(addToCart({ slug, qty }));
    setAdded(true);
    if (openCart) dispatch(setCartOpen(true));
  };

  // Bar over the product photo (desktop, shown on hover).
  if (variant === "tile") {
    return (
      <button
        type="button"
        onClick={add}
        className={`flex h-10 w-full items-center justify-center gap-1.5 rounded-lg text-[0.9rem] font-medium shadow-[0_4px_14px_-6px_rgb(0_0_0/0.35)] transition-colors duration-200 ${
          added ? "bg-accent text-white" : "bg-white/95 text-ink backdrop-blur-sm hover:bg-brand hover:text-white"
        }`}
      >
        {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
        <span aria-live="polite">{added ? "Added to cart" : "Add to cart"}</span>
      </button>
    );
  }

  // Small round button on the product photo (touch screens).
  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={add}
        aria-label={added ? "Added to cart" : `Add ${name} to cart`}
        className={`grid h-9 w-9 place-items-center rounded-full shadow-[0_2px_8px_-2px_rgb(0_0_0/0.35)] transition-colors duration-200 ${
          added ? "bg-accent text-white" : "bg-white text-ink active:bg-brand active:text-white"
        }`}
      >
        {added ? <Check className="h-4 w-4" /> : <Plus className="h-[1.1rem] w-[1.1rem]" />}
      </button>
    );
  }

  return (
    <button type="button" onClick={add} className={`btn w-full ${added ? "bg-accent text-white" : "btn-primary"}`}>
      {added ? (
        <>
          <Check className="h-4 w-4" /> Added to cart
        </>
      ) : (
        "Add to cart"
      )}
    </button>
  );
}
