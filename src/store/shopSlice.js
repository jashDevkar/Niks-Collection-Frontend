import { createSlice } from "@reduxjs/toolkit";

export const SHOP_STORAGE_KEY = "niks-shop";

// Cart and saved pieces hold product ids only; names and prices always come from the server.
const isId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

const initialState = {
  cart: [], // [{ id, qty }]
  wishlist: [], // [id]
  cartOpen: false,
};

const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { id, qty = 1 } = action.payload;
      const line = state.cart.find((l) => l.id === id);
      if (line) line.qty = Math.min(line.qty + qty, 20);
      else state.cart.push({ id, qty });
    },
    setQty: (state, action) => {
      const { id, qty } = action.payload;
      if (qty <= 0) state.cart = state.cart.filter((l) => l.id !== id);
      else {
        const line = state.cart.find((l) => l.id === id);
        if (line) line.qty = Math.min(qty, 20);
      }
    },
    removeFromCart: (state, action) => {
      state.cart = state.cart.filter((l) => l.id !== action.payload);
    },
    toggleWishlist: (state, action) => {
      const id = action.payload;
      state.wishlist = state.wishlist.includes(id) ? state.wishlist.filter((s) => s !== id) : [...state.wishlist, id];
    },
    // Drops products that are no longer in the shop (hidden or deleted).
    forgetProducts: (state, action) => {
      const gone = new Set(action.payload);
      state.cart = state.cart.filter((l) => !gone.has(l.id));
      state.wishlist = state.wishlist.filter((id) => !gone.has(id));
    },
    setCartOpen: (state, action) => {
      state.cartOpen = action.payload;
    },
    // Restores the saved cart. Entries from the old sample shop (slugs, not ids) are dropped.
    hydrateShop: (state, action) => {
      const { cart, wishlist } = action.payload || {};
      if (Array.isArray(cart)) {
        state.cart = cart.filter((l) => isId(l?.id) && Number.isInteger(l.qty) && l.qty > 0).map((l) => ({ id: l.id, qty: Math.min(l.qty, 20) }));
      }
      if (Array.isArray(wishlist)) state.wishlist = [...new Set(wishlist.filter(isId))];
    },
  },
});

export const { addToCart, setQty, removeFromCart, toggleWishlist, forgetProducts, setCartOpen, hydrateShop } =
  shopSlice.actions;

export const selectCartCount = (s) => s.shop.cart.reduce((n, l) => n + l.qty, 0);

export default shopSlice.reducer;
