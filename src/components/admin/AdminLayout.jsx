import { Link, NavLink, useNavigate } from "react-router";
import { LogOut, Store } from "lucide-react";
import { useAdminLogout } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";

function AdminMark() {
  return (
    <Link to="/admin/products" className="flex items-baseline gap-2 leading-none">
      <span className="font-display text-[1.45rem] font-bold text-brand">Niks</span>
      <span className="hidden rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-deep sm:inline">Admin</span>
    </Link>
  );
}

const sections = [
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
];

// fit: the page fills the screen exactly and doesn't scroll; the page scrolls its own list instead.
export default function AdminLayout({ admin, fit = false, children }) {
  const navigate = useNavigate();
  const clearSession = useAdminLogout();
  const logout = () => {
    clearSession();
    notify.info("You're logged out.");
    navigate("/admin", { replace: true });
  };

  return (
    <div className={fit ? "flex h-dvh flex-col overflow-hidden bg-surface" : "min-h-screen bg-surface"}>
      <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-white">
        <div className="container-x flex h-14 items-center gap-3 sm:gap-8">
          <AdminMark />
          <nav aria-label="Admin sections" className="flex h-full items-stretch gap-1">
            {sections.map((s) => (
              <NavLink
                key={s.to}
                to={s.to}
                className={({ isActive }) =>
                  `flex items-center border-b-2 px-2 text-sm font-medium transition-colors sm:px-3 ${
                    isActive ? "border-brand text-ink" : "border-transparent text-ink-soft hover:text-ink"
                  }`
                }
              >
                {s.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-0.5 text-sm sm:gap-1">
            {admin && <span className="mr-3 hidden text-ink-soft lg:inline">{admin.email}</span>}
            <Link to="/" aria-label="View shop" className="flex items-center gap-2 rounded-full px-2.5 py-2 hover:bg-surface sm:px-3">
              <Store className="h-4 w-4" /> <span className="hidden sm:inline">View shop</span>
            </Link>
            {admin && (
              <button onClick={logout} aria-label="Log out" className="flex items-center gap-2 rounded-full px-2.5 py-2 hover:bg-surface sm:px-3">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Log out</span>
              </button>
            )}
          </div>
        </div>
      </header>
      {fit ? <main className="flex min-h-0 flex-1 flex-col">{children}</main> : children}
    </div>
  );
}
