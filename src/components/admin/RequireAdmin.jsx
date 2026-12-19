import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";
import { adminApi, adminToken } from "@/lib/adminApi";
import Spinner from "@/components/common/Spinner.jsx";

// Lets admin pages render only after the server confirms the stored token belongs to an admin.
export default function RequireAdmin() {
  const [state, setState] = useState(() => (adminToken.get() ? { status: "checking" } : { status: "out" }));

  useEffect(() => {
    if (state.status !== "checking") return;
    let cancelled = false;
    adminApi
      .me()
      .then(({ admin }) => !cancelled && setState({ status: "in", admin }))
      .catch((err) => {
        if (cancelled) return;
        // Drop the token on any failure so the login page doesn't bounce straight back here.
        adminToken.clear();
        setState({ status: "out", message: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [state.status]);

  if (state.status === "checking") {
    return (
      <div className="grid min-h-screen place-items-center bg-surface">
        <Spinner color="border-brand" />
      </div>
    );
  }
  if (state.status === "out") return <Navigate to="/admin" replace state={{ message: state.message }} />;
  return <Outlet context={{ admin: state.admin }} />;
}
