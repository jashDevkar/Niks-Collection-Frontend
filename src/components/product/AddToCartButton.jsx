import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Check, Plus } from "lucide-react";
import { addToCart, setCartOpen } from "@/store/shopSlice.js";

// compact: round icon button for product cards. Otherwise a full-width pill.
export default function AddToCartButton({ slug, name, qty = 1, compact = false, openCart = false }) {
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

  if (compact) {
    return (
      <button
        type="button"
        onClick={add}
        aria-label={`Add ${name} to cart`}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-200 ${
          added ? "border-accent bg-accent text-white" : "border-line text-ink hover:border-brand hover:bg-brand hover:text-white"
        }`}
      >
        {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        <span className="sr-only" aria-live="polite">
          {added ? "Added to cart" : ""}
        </span>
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
