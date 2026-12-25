import { Link } from "react-router";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Minus, Plus, X } from "lucide-react";

import { useProductsByIds } from "@/api/shop.js";
import { FREE_SHIPPING_FROM, whatsappLink } from "@/data/site";
import { formatPrice } from "@/lib/format.js";
import { imageUrl } from "@/lib/media.js";
import { forgetProducts, removeFromCart, setCartOpen, setQty } from "@/store/shopSlice.js";

export default function CartDrawer() {
  const dispatch = useDispatch();
  const open = useSelector((s) => s.shop.cartOpen);
  const cart = useSelector((s) => s.shop.cart);
  const panelRef = useRef(null);

  // Names and prices come from the server, so the cart always shows today's price.
  const ids = cart.map((l) => l.id);
  const { data: found, isSuccess, isPending, isError, isPlaceholderData, refetch } = useProductsByIds(ids);
  const byId = new Map((found ?? []).map((p) => [p.id, p]));
  const lines = cart.map((l) => ({ ...l, product: byId.get(l.id) })).filter((l) => l.product);
  const loading = cart.length > 0 && isPending;

  // Pieces taken out of the shop since they were added: drop them from the cart.
  const idsKey = ids.join(",");
  useEffect(() => {
    if (!isSuccess || isPlaceholderData) return;
    const shown = new Set(found.map((p) => p.id));
    const gone = idsKey.split(",").filter((id) => id && !shown.has(id));
    if (gone.length) dispatch(forgetProducts(gone));
  }, [isSuccess, isPlaceholderData, found, idsKey, dispatch]);

  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const toFree = Math.max(FREE_SHIPPING_FROM - subtotal, 0);
  const close = () => dispatch(setCartOpen(false));

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && dispatch(setCartOpen(false));
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, dispatch]);

  if (!open) return null;

  const orderText =
    "Hi Niks Collection, I'd like to order:\n" +
    lines.map((l) => `• ${l.product.name} × ${l.qty} (${formatPrice(l.product.price * l.qty)})`).join("\n") +
    `\nSubtotal: ${formatPrice(subtotal)}`;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 animate-[fade_.2s_ease-out] bg-ink/40" onClick={close} aria-hidden="true" />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className="absolute right-0 top-0 flex h-full w-full max-w-[26rem] animate-[drawer-in_.28s_cubic-bezier(.2,.7,.2,1)] flex-col bg-white outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="text-xl">Your cart</h2>
          <button
            onClick={close}
            aria-label="Close cart"
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <ul className="flex-1 divide-y divide-line px-6" aria-busy="true" aria-label="Loading your cart">
            {cart.map((l) => (
              <li key={l.id} className="flex gap-4 py-5" aria-hidden="true">
                <div className="h-[100px] w-[80px] animate-pulse rounded-md bg-surface" />
                <div className="flex-1 space-y-2 pt-1">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-surface" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-surface" />
                </div>
              </li>
            ))}
          </ul>
        ) : cart.length > 0 && isError && lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
            <p className="font-display text-2xl">Your cart didn&apos;t load.</p>
            <p className="text-ink-soft">Your pieces are still saved. Check your connection, then try again.</p>
            <button onClick={() => refetch()} className="btn btn-primary">
              Try again
            </button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
            <p className="font-display text-2xl">Your cart is empty.</p>
            <p className="text-ink-soft">Start with our bestsellers, or browse a collection.</p>
            <Link to="/shop" onClick={close} className="btn btn-primary">
              Shop all pieces
            </Link>
          </div>
        ) : (
          <>
            {FREE_SHIPPING_FROM > 0 && (
            <div className="border-b border-line px-6 py-4 text-sm">
              <p>
                {toFree > 0 ? (
                  <>
                    Add <strong>{formatPrice(toFree)}</strong> more for free shipping.
                  </>
                ) : (
                  <>Your order ships free.</>
                )}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-500"
                  style={{ width: `${Math.min((subtotal / FREE_SHIPPING_FROM) * 100, 100)}%` }}
                />
              </div>
            </div>
            )}

            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map(({ id, qty, product }) => (
                <li key={id} className="flex gap-4 py-5">
                  <Link to={`/product/${id}`} onClick={close} className="shrink-0">
                    <img loading="lazy" decoding="async"
                      src={imageUrl(product.images[0], { width: 160, height: 200 })}
                      alt=""
                      width={80}
                      height={100}
                      className="h-[100px] w-[80px] rounded-md object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/product/${id}`} onClick={close} className="font-medium leading-snug hover:text-brand">
                        {product.name}
                      </Link>
                      <span className="shrink-0 font-semibold">{formatPrice(product.price * qty)}</span>
                    </div>
                    <p className="text-sm text-ink-soft">{formatPrice(product.price)} each</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-line">
                        <button
                          aria-label={`Decrease quantity of ${product.name}`}
                          onClick={() => dispatch(setQty({ id, qty: qty - 1 }))}
                          className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <button
                          aria-label={`Increase quantity of ${product.name}`}
                          onClick={() => dispatch(setQty({ id, qty: qty + 1 }))}
                          className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        onClick={() => dispatch(removeFromCart(id))}
                        className="text-sm text-ink-soft underline-offset-4 hover:text-brand hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line bg-surface px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span>Subtotal</span>
                <span className="font-display text-xl">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                Online checkout is coming soon. Send your cart on WhatsApp and we&apos;ll confirm the total and
                delivery date.
              </p>
              <a href={whatsappLink(orderText)} target="_blank" rel="noreferrer" className="btn btn-primary mt-4 w-full">
                Order on WhatsApp
              </a>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
