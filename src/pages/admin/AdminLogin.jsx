import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { adminToken, useAdminLogin, useAdminLogout } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import Field from "@/components/admin/Field.jsx";
import { inputClass } from "@/components/admin/inputClass.js";
import PasswordInput from "@/components/common/PasswordInput.jsx";

export default function AdminLogin() {
  useDocumentTitle("Admin login");
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useAdminLogin();
  const clearSession = useAdminLogout();

  // Already logged in on this device: go straight to the dashboard.
  useEffect(() => {
    if (adminToken.get()) navigate("/admin/dashboard", { replace: true });
  }, [navigate]);

  // A message passed back by the dashboard guard, e.g. an expired session. Show it once.
  const guardMessage = location.state?.message;
  useEffect(() => {
    if (!guardMessage) return;
    notify.error(guardMessage);
    clearSession(); // forget the failed session check so the message can't come back on a later visit
    navigate(location.pathname, { replace: true, state: null });
  }, [guardMessage, location.pathname, navigate, clearSession]);

  const submit = (e) => {
    e.preventDefault();
    if (login.isPending) return;
    if (!email.trim() || !password) return notify.error("Enter your email and password.");

    login.mutate(
      { email: email.trim(), password },
      {
        onSuccess: ({ admin }) => {
          notify.success(`Welcome back, ${admin.name}.`);
          navigate("/admin/dashboard", { replace: true });
        },
        onError: notify.error,
      }
    );
  };

  return (
    <AdminLayout>
      <div className="container-x grid min-h-[calc(100vh-4rem)] place-items-center py-12">
        <form onSubmit={submit} noValidate className="w-full max-w-sm rounded-2xl border border-line bg-white p-8">
          <h1 className="text-[2.2rem]">Admin login</h1>
          <p className="mt-2 text-ink-soft">For shop staff. Customers log in from the shop.</p>

          <div className="mt-7 space-y-4">
            <Field id="admin-email" label="Email">
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputClass(false)} h-11`}
              />
            </Field>
            <Field id="admin-password" label="Password">
              <PasswordInput
                id="admin-password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass(false)} h-11`}
              />
            </Field>
          </div>

          <button type="submit" disabled={login.isPending} className="btn btn-primary mt-6 w-full disabled:opacity-60">
            {login.isPending ? "Checking…" : "Log in"}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
