import { Navigate, Outlet } from "react-router";
import { adminToken, useAdminMe } from "@/api/admin.js";
import Spinner from "@/components/common/Spinner.jsx";

// Lets admin pages render only after the server confirms the stored token belongs to an admin.
export default function RequireAdmin() {
  const hasToken = Boolean(adminToken.get());
  const me = useAdminMe({ enabled: hasToken });

  // Check the error first: a rejected token has just been cleared, and the reason must go with the redirect.
  // useAdminMe has dropped the token; the login page shows the reason as a toast.
  if (me.isError) return <Navigate to="/admin" replace state={{ message: me.error.message }} />;
  if (!hasToken) return <Navigate to="/admin" replace />;
  if (me.isPending) {
    return (
      <div className="grid min-h-screen place-items-center bg-surface">
        <Spinner color="border-brand" />
      </div>
    );
  }
  return <Outlet context={{ admin: me.data.admin }} />;
}
