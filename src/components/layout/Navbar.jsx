import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";

import Wordmark from "./Wordmark.jsx";
import { navLinks } from "@/data/site";
import { logout } from "@/store/authSlice.js";
import { selectCartCount, setCartOpen } from "@/store/shopSlice.js";

function Count({ n }) {
  if (!n) return null;
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-brand px-1 text-[0.65rem] font-semibold leading-none text-white">
      {n}
    </span>
  );
}

const iconBtn =
  "relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface hover:text-brand";

function NavLinks({ onNavigate, className, itemClass }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const current = pathname === "/shop" ? params.get("category") : null;

  return (
    <ul className={className}>
      {navLinks.map((item) => {
        const active = current && item.href.endsWith(`=${current}`);
        return (
          <li key={item.href}>
            <Link
              to={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`${itemClass} ${active ? "text-brand" : ""}`}
            >
              {item.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  // Once the page has scrolled, a shadow separates the bar from white sections under it.
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const accountRef = useRef(null);

  const { isAuthenticated, user, loading } = useSelector((s) => s.auth);
  const cartCount = useSelector(selectCartCount);
  const savedCount = useSelector((s) => s.shop.wishlist.length);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the phone menu is open: the page behind is dimmed and doesn't scroll; Escape closes it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!accountOpen) return;
    const close = (e) => {
      if (!accountRef.current?.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [accountOpen]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    setSearchOpen(false);
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  const handleLogout = () => {
    dispatch(logout());
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/login");
  };

  const raised = scrolled || menuOpen || searchOpen;

  return (
    <>
      {menuOpen && (
        // Outside <header>: its backdrop-blur would otherwise confine this fixed layer to the header.
        <div
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 animate-[fade_.18s_ease-out] bg-ink/45 lg:hidden"
        />
      )}
      <header
        className={`sticky top-0 z-40 border-b border-line transition-shadow duration-200 ${
          menuOpen ? "bg-white" : "bg-white/95 backdrop-blur"
        } ${raised ? "shadow-[0_8px_24px_-14px_rgb(0_0_0/0.35)]" : ""}`}
      >
        <div className="container-x flex h-[4.5rem] items-center gap-4">
          <button
            className={`${iconBtn} -ml-2 lg:hidden`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Wordmark className="max-lg:mx-auto max-lg:translate-x-5" />

          <nav aria-label="Categories" className="ml-10 hidden lg:block">
              <NavLinks
                className="flex items-center gap-7"
                itemClass="text-[0.95rem] font-medium text-ink transition-colors hover:text-brand"
              />
          </nav>

          <div className="ml-auto flex items-center gap-0.5 lg:ml-auto">
            <button
              className={iconBtn}
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
            >
              <Search className="h-5 w-5" />
            </button>

            <Link to="/shop?saved=1" className={`${iconBtn} max-sm:hidden`} aria-label={`Saved pieces (${savedCount})`}>
              <Heart className="h-5 w-5" />
              <Count n={savedCount} />
            </Link>

            <div className="relative max-lg:hidden" ref={accountRef}>
              {isAuthenticated ? (
                <>
                  <button
                    className={iconBtn}
                    aria-label="Account"
                    aria-expanded={accountOpen}
                    onClick={() => setAccountOpen((v) => !v)}
                  >
                    <User className="h-5 w-5" />
                  </button>
                  {accountOpen && (
                    <div className="absolute right-0 top-12 w-60 animate-[drop_.18s_ease-out] rounded-xl border border-line bg-white p-2 shadow-[0_20px_40px_-20px_rgb(42_20_33/0.35)]">
                      <p className="truncate px-3 pb-2 pt-1 text-sm text-ink-soft">{user?.email}</p>
                      <Link
                        to="/shop?saved=1"
                        onClick={() => setAccountOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm hover:bg-surface"
                      >
                        Saved pieces
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm text-brand hover:bg-surface"
                      >
                        Log out
                      </button>
                    </div>
                  )}
    </>
            ) : (
              <Link
                to="/login"
                className={`${iconBtn} ${loading ? "opacity-40" : ""}`}
                aria-label="Log in"
              >
                <User className="h-5 w-5" />
              </Link>
            )}
          </div>

          <button
            className={`${iconBtn} -mr-2`}
            aria-label={`Cart (${cartCount} items)`}
            onClick={() => dispatch(setCartOpen(true))}
          >
            <ShoppingBag className="h-5 w-5" />
            <Count n={cartCount} />
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="animate-[drop_.18s_ease-out] border-t border-line bg-white">
          <form onSubmit={submitSearch} className="container-x flex items-center gap-3 py-3" role="search">
            <Search className="h-5 w-5 shrink-0 text-ink-soft" />
            <label htmlFor="site-search" className="sr-only">
              Search the shop
            </label>
            <input
              id="site-search"
              ref={searchRef}
              name="q"
              placeholder="Search rakhis, bracelets, brooches…"
              className="h-11 w-full bg-transparent text-base outline-none placeholder:text-ink-soft/70"
              onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
            />
            <button type="submit" className="btn btn-primary min-h-10 px-5 text-sm">
              Search
            </button>
          </form>
        </div>
      )}

      {menuOpen && (
        <div className="max-h-[calc(100dvh-7rem)] animate-[drop_.18s_ease-out] overflow-y-auto border-t border-line bg-white shadow-[0_18px_30px_-16px_rgb(0_0_0/0.4)] lg:hidden">
          <div className="container-x py-4">
              <NavLinks
                onNavigate={() => setMenuOpen(false)}
                className="divide-y divide-line"
                itemClass="block py-3 text-base font-medium text-ink"
              />
            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[0.9375rem] text-ink-soft">
              <Link to="/shop?saved=1" onClick={() => setMenuOpen(false)} className="py-1.5">
                Saved pieces {savedCount > 0 && `(${savedCount})`}
              </Link>
              {isAuthenticated ? (
                <>
                  <p className="truncate py-1.5 text-ink-soft">{user?.email}</p>
                  <button onClick={handleLogout} className="py-1.5 text-left text-brand">
                    Log out
                  </button>
                </>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className="py-1.5">
                  Log in or create an account
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
    </>
  );
}
