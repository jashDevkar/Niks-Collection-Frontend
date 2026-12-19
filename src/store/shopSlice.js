import { createSlice } from "@reduxjs/toolkit";

export const SHOP_STORAGE_KEY = "niks-shop";

const initialState = {
  cart: [], // [{ slug, qty }]
  wishlist: [], // [slug]
  cartOpen: false,
};

const shopSlice = createSlice({
  name: "shop",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { slug, qty = 1 } = action.payload;
      const line = state.cart.find((l) => l.slug === slug);
      if (line) line.qty = Math.min(line.qty + qty, 20);
      else state.cart.push({ slug, qty });
    },
    setQty: (state, action) => {
      const { slug, qty } = action.payload;
      if (qty <= 0) state.cart = state.cart.filter((l) => l.slug !== slug);
      else {
        const line = state.cart.find((l) => l.slug === slug);
        if (line) line.qty = Math.min(qty, 20);
      }
    },
    removeFromCart: (state, action) => {
      state.cart = state.cart.filter((l) => l.slug !== action.payload);
    },
    toggleWishlist: (state, action) => {
      const slug = action.payload;
      state.wishlist = state.wishlist.includes(slug)
        ? state.wishlist.filter((s) => s !== slug)
        : [...state.wishlist, slug];
    },
    setCartOpen: (state, action) => {
      state.cartOpen = action.payload;
    },
    hydrateShop: (state, action) => {
      const { cart, wishlist } = action.payload || {};
      if (Array.isArray(cart)) state.cart = cart;
      if (Array.isArray(wishlist)) state.wishlist = wishlist;
    },
  },
});

export const { addToCart, setQty, removeFromCart, toggleWishlist, setCartOpen, hydrateShop } =
  shopSlice.actions;

export const selectCartCount = (s) => s.shop.cart.reduce((n, l) => n + l.qty, 0);

export default shopSlice.reducer;
