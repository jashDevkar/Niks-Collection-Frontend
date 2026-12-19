import { Link, useNavigate } from "react-router";
import { LogOut, Store } from "lucide-react";
import { useAdminLogout } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";

function AdminMark() {
  return (
    <Link to="/admin/dashboard" className="flex items-baseline gap-2 leading-none">
      <span className="font-display text-[1.7rem] text-brand">Niks</span>
      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-deep">Admin</span>
    </Link>
  );
}

export default function AdminLayout({ admin, children }) {
  const navigate = useNavigate();
  const clearSession = useAdminLogout();
  const logout = () => {
    clearSession();
    notify.info("You're logged out.");
    navigate("/admin", { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="container-x flex h-16 items-center gap-4">
          <AdminMark />
          <div className="ml-auto flex items-center gap-1 text-sm">
            {admin && <span className="mr-3 hidden text-ink-soft sm:inline">{admin.email}</span>}
            <Link to="/" className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-surface">
              <Store className="h-4 w-4" /> View shop
            </Link>
            {admin && (
              <button onClick={logout} className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-surface">
                <LogOut className="h-4 w-4" /> Log out
              </button>
            )}
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
