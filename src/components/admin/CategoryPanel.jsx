import { useState } from "react";
import { adminApi } from "@/lib/adminApi";
import Field from "./Field.jsx";
import { inputClass } from "./inputClass.js";

// Add a category and see the ones already saved.
export default function CategoryPanel({ categories, loading, loadError, onRetry, onCreated }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setSaved("");
    if (!name.trim()) {
      setError("Give the category a name.");
      return;
    }
    setBusy(true);
    try {
      const { category } = await adminApi.createCategory({ name, description });
      onCreated(category);
      setSaved(`Added “${category.name}”.`);
      setName("");
      setDescription("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="categories-heading" className="rounded-2xl border border-line bg-white p-6">
      <h2 id="categories-heading" className="text-[1.6rem]">
        Categories
      </h2>

      <form onSubmit={submit} noValidate className="mt-5 space-y-3">
        <Field id="cat-name" label="New category" error={error}>
          <input
            id="cat-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rakhis"
            aria-invalid={!!error}
            className={`${inputClass(error)} h-11`}
          />
        </Field>
        <Field id="cat-desc" label="Short description" hint="Optional. Shown on the shop page later.">
          <textarea
            id="cat-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass(false)} py-2.5`}
          />
        </Field>
        <button type="submit" disabled={busy} className="btn btn-quiet w-full disabled:opacity-60">
          {busy ? "Adding…" : "Add category"}
        </button>
        {saved && (
          <p role="status" className="text-sm text-accent">
            {saved}
          </p>
        )}
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-sm font-medium text-ink">Saved categories</p>
        {loading ? (
          <p className="mt-2 text-sm text-ink-soft">Loading…</p>
        ) : loadError ? (
          <p className="mt-2 text-sm text-red-700">
            {loadError}{" "}
            <button onClick={onRetry} className="font-medium underline underline-offset-2">
              Try again
            </button>
          </p>
        ) : categories.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.map((c) => (
              <li key={c.id} className="rounded-full border border-line px-3 py-1 text-sm">
                {c.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink-soft">None yet. Add your first category above.</p>
        )}
      </div>
    </section>
  );
}
