import { Outlet } from "react-router";

import AnnouncementBar from "./AnnouncementBar.jsx";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import CartDrawer from "./CartDrawer.jsx";
import ScrollToTop from "./ScrollToTop.jsx";
import ThemePicker from "../dev/ThemePicker.jsx";

// Shared chrome around every page.
export default function Layout() {
  return (
    <>
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      {import.meta.env.DEV && <ThemePicker />}
    </>
  );
}
