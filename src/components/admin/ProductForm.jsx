import { useState } from "react";
import { adminApi } from "@/lib/adminApi";
import { formatPrice } from "@/data/catalog";
import Field from "./Field.jsx";
import { inputClass } from "./inputClass.js";
import ImageUploader from "./ImageUploader.jsx";

const EMPTY = { name: "", categoryId: "", price: "", discountPercent: "", description: "", images: [] };

// Selling price shown to customers: price minus the discount, rounded to whole rupees.
const sellingPrice = (price, pct) => Math.round(price * (1 - (pct || 0) / 100));

export default function ProductForm({ categories, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [problems, setProblems] = useState({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [key]: value }));
    setProblems((p) => ({ ...p, [key]: undefined }));
    setSaved("");
  };

  const price = Number(form.price);
  const pct = Number(form.discountPercent);
  const showPreview = price > 0 && pct >= 0 && pct <= 90;

  const validate = () => {
    const p = {};
    if (!form.name.trim()) p.name = "Give the product a name.";
    if (!form.categoryId) p.categoryId = "Choose a category.";
    if (!(price > 0)) p.price = "Enter a price above ₹0.";
    if (form.discountPercent !== "" && !(pct >= 0 && pct <= 90)) p.discountPercent = "Discount must be between 0% and 90%.";
    return p;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setSaved("");
    const p = validate();
    setProblems(p);
    if (Object.keys(p).length) {
      document.getElementById(`product-${Object.keys(p)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const { product } = await adminApi.createProduct({
        ...form,
        price,
        discountPercent: form.discountPercent === "" ? 0 : pct,
      });
      onSaved(product);
      setSaved(`Saved “${product.name}”.`);
      // Keep the category picked: admins usually add several products to one category.
      setForm({ ...EMPTY, categoryId: form.categoryId });
    } catch (err) {
      setProblems(err.problems ?? {});
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const noCategories = categories.length === 0;

  return (
    <form onSubmit={submit} noValidate aria-labelledby="product-heading" className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      <h2 id="product-heading" className="text-[1.9rem]">
        Add a product
      </h2>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field id="product-name" label="Product name" error={problems.name} className="sm:col-span-2">
          <input
            id="product-name"
            value={form.name}
            onChange={set("name")}
            placeholder="e.g. Om pearl kundan rakhi"
            aria-invalid={!!problems.name}
            className={`${inputClass(problems.name)} h-11`}
          />
        </Field>

        <Field
          id="product-categoryId"
          label="Category"
          error={problems.categoryId}
          hint={noCategories ? "Add a category on the right first." : undefined}
          className="sm:col-span-2"
        >
          <select
            id="product-categoryId"
            value={form.categoryId}
            onChange={set("categoryId")}
            disabled={noCategories}
            aria-invalid={!!problems.categoryId}
            className={`${inputClass(problems.categoryId)} h-11 disabled:bg-surface`}
          >
            <option value="">{noCategories ? "No categories yet" : "Choose a category"}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field id="product-price" label="Price (₹)" hint="The full price, before any discount." error={problems.price}>
          <input
            id="product-price"
            type="number"
            inputMode="decimal"
            min="1"
            step="1"
            value={form.price}
            onChange={set("price")}
            placeholder="e.g. 449"
            aria-invalid={!!problems.price}
            className={`${inputClass(problems.price)} h-11`}
          />
        </Field>

        <Field id="product-discountPercent" label="Discount (%)" hint="Leave empty for no discount." error={problems.discountPercent}>
          <input
            id="product-discountPercent"
            type="number"
            inputMode="decimal"
            min="0"
            max="90"
            step="1"
            value={form.discountPercent}
            onChange={set("discountPercent")}
            placeholder="e.g. 10"
            aria-invalid={!!problems.discountPercent}
            className={`${inputClass(problems.discountPercent)} h-11`}
          />
        </Field>

        {showPreview && (
          <p className="rounded-lg bg-surface px-4 py-3 text-[0.95rem] sm:col-span-2" aria-live="polite">
            Customers pay <strong className="text-brand">{formatPrice(sellingPrice(price, pct))}</strong>
            {pct > 0 && (
              <>
                {" "}
                instead of <s>{formatPrice(price)}</s>, saving {formatPrice(price - sellingPrice(price, pct))}.
              </>
            )}
          </p>
        )}

        <Field id="product-description" label="Description" hint="Optional. Materials, size, what's in the box." className="sm:col-span-2">
          <textarea
            id="product-description"
            rows={4}
            value={form.description}
            onChange={set("description")}
            className={`${inputClass(false)} py-2.5`}
          />
        </Field>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-ink">Photos</p>
          <ImageUploader value={form.images} onChange={set("images")} error={problems.images} />
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="mt-6 rounded-lg bg-brand-soft px-4 py-3 text-sm font-medium text-brand-deep">
          {saved} Add another, or view it later once the shop reads from the database.
        </p>
      )}

      <div className="mt-6 flex justify-end">
        <button type="submit" disabled={busy} className="btn btn-primary min-w-40 disabled:opacity-60">
          {busy ? "Saving…" : "Save product"}
        </button>
      </div>
    </form>
  );
}
