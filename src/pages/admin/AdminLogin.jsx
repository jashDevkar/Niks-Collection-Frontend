import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { adminApi, adminToken } from "@/lib/adminApi";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import Field from "@/components/admin/Field.jsx";
import { inputClass } from "@/components/admin/inputClass.js";

export default function AdminLogin() {
  useDocumentTitle("Admin login");
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // A message passed back by the dashboard guard, e.g. an expired session.
  const [error, setError] = useState(location.state?.message ?? "");
  const [busy, setBusy] = useState(false);

  // Already logged in on this device: go straight to the dashboard.
  useEffect(() => {
    if (adminToken.get()) navigate("/admin/dashboard", { replace: true });
  }, [navigate]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const { token } = await adminApi.login(email, password);
      adminToken.set(token);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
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
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass(false)} h-11`}
              />
            </Field>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full disabled:opacity-60">
            {busy ? "Checking…" : "Log in"}
          </button>
        </form>
      </div>
    </AdminLayout>
  );
}
