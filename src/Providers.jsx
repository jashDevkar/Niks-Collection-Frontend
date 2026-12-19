import { Provider, useDispatch, useStore } from "react-redux";
import { store } from "@/store/store.js";
import { useEffect } from "react";
import { loadFromStorage, logout } from "@/store/authSlice.js";
import { hydrateShop, SHOP_STORAGE_KEY } from "@/store/shopSlice.js";
import { url } from "@/constants.js";

function LoadUser() {
  const dispatch = useDispatch();

  useEffect(() => {
    const checkUser = async () => {
      const jsonData = localStorage.getItem("auth");
      if (!jsonData) {
        dispatch(logout());
        return;
      }
      try {
        const parsed = JSON.parse(jsonData);
        const response = await fetch(`${url}/verify-user`, {
          headers: { "Content-Type": "application/json", token: parsed.token },
        });
        dispatch(response.ok ? loadFromStorage() : logout());
      } catch (err) {
        // Server unreachable: keep the stored session rather than leaving the UI in a loading state.
        console.error("Error verifying user:", err);
        dispatch(loadFromStorage());
      }
    };

    checkUser();
  }, [dispatch]);

  return null;
}

function PersistShop() {
  const dispatch = useDispatch();
  const reduxStore = useStore();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SHOP_STORAGE_KEY) || "null");
      if (saved) dispatch(hydrateShop(saved));
    } catch {}

    return reduxStore.subscribe(() => {
      const { cart, wishlist } = reduxStore.getState().shop;
      localStorage.setItem(SHOP_STORAGE_KEY, JSON.stringify({ cart, wishlist }));
    });
  }, [dispatch, reduxStore]);

  return null;
}

export default function Providers({ children }) {
  return (
    <Provider store={store}>
      <LoadUser />
      <PersistShop />
      {children}
    </Provider>
  );
}
