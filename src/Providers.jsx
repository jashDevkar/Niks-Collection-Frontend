import { useEffect, useState } from "react";
import { Provider, useDispatch, useStore } from "react-redux";
import { QueryClientProvider } from "@tanstack/react-query";
import { ToastContainer } from "react-toastify";

import { store } from "@/store/store.js";
import { loadFromStorage, logout } from "@/store/authSlice.js";
import { hydrateShop, SHOP_STORAGE_KEY } from "@/store/shopSlice.js";
import { queryClient } from "@/api/queryClient.js";
import { useSessionCheck } from "@/api/auth.js";
import { toastContainerProps } from "@/lib/toast.js";

function readStoredToken() {
  try {
    return JSON.parse(localStorage.getItem("auth") || "null")?.token ?? null;
  } catch {
    return null;
  }
}

// On page load, checks the saved customer session with the server.
function LoadUser() {
  const dispatch = useDispatch();
  const [token] = useState(readStoredToken);
  const { status, error } = useSessionCheck(token);

  useEffect(() => {
    if (!token) dispatch(logout());
    else if (status === "success") dispatch(loadFromStorage());
    // Rejected token: sign out. Server unreachable or erroring: keep the saved session for now.
    else if (status === "error") dispatch(error?.status === 401 ? logout() : loadFromStorage());
  }, [token, status, error, dispatch]);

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
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <LoadUser />
        <PersistShop />
        {children}
        <ToastContainer {...toastContainerProps} />
      </Provider>
    </QueryClientProvider>
  );
}
