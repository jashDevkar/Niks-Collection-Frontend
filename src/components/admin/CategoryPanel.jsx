import { useState } from "react";
import { useCreateCategory } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";
import Field from "./Field.jsx";
import { inputClass } from "./inputClass.js";

// Add a category and see the ones already saved.
// A new category is added to the cached list by useCreateCategory, so the list updates by itself.
export default function CategoryPanel({ categories, loading, loadError, retrying, onRetry }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  // Field hint for a missing name; server replies (e.g. "already exists") are toasts.
  const [error, setError] = useState("");
  const create = useCreateCategory();
  const busy = create.isPending;

  const submit = (e) => {
    e.preventDefault();
    if (busy) return;
    if (!name.trim()) {
      setError("Give the category a name.");
      return;
    }
    setError("");
    create.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: ({ category }) => {
          notify.success(`Added “${category.name}”.`);
          setName("");
          setDescription("");
        },
        onError: notify.error,
      }
    );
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
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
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
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <p className="text-sm font-medium text-ink">Saved categories</p>
        {loading ? (
          <p className="mt-2 text-sm text-ink-soft">Loading…</p>
        ) : loadError ? (
          <p className="mt-2 text-sm text-red-700">
            {loadError}{" "}
            <button onClick={onRetry} disabled={retrying} className="font-medium underline underline-offset-2 disabled:opacity-60">
              {retrying ? "Trying…" : "Try again"}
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
