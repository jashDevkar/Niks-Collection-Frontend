import { useEffect, useRef, useState } from "react";
import { useCreateProduct, useDeleteUpload, useUpdateProduct } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";
import { formatPrice } from "@/lib/format.js";
import Field from "./Field.jsx";
import { inputClass } from "./inputClass.js";
import ImageUploader from "./ImageUploader.jsx";
import VideoUploader from "./VideoUploader.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";

const EMPTY = {
  name: "",
  categoryId: "",
  makeDays: "",
  price: "",
  discountPercent: "",
  description: "",
  details: "",
  badge: "",
  featured: false,
  isActive: true,
  images: [],
  video: null,
};

// A saved product as form values (inputs hold text).
const toForm = (p) => ({
  name: p.name,
  categoryId: p.category,
  makeDays: String(p.makeDays ?? ""),
  price: String(p.price),
  discountPercent: p.discountPercent ? String(p.discountPercent) : "",
  description: p.description ?? "",
  details: (p.details ?? []).join("\n"),
  badge: p.badge ?? "",
  featured: Boolean(p.featured),
  isActive: p.isActive !== false,
  images: p.images ?? [],
  video: p.video ?? null,
});

const mediaOf = (p) => (p ? [...p.images, p.video].filter(Boolean) : []);
// Keep in step with the server's Product model.
const MAX_MAKE_DAYS = 60;
const MAX_DETAILS = 6;
const MAX_DETAIL_LENGTH = 120;
const MAX_BADGE_LENGTH = 24;

// Highlights are typed one per line.
const toLines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);

// Selling price shown to customers: price minus the discount, rounded to whole rupees.
const sellingPrice = (price, pct) => Math.round(price * (1 - (pct || 0) / 100));

// Adds a product, or edits one when `product` is given. The page renders it with key={product.id},
// so the form starts fresh for each product.
export default function ProductForm({ categories, product, labelledBy, onSaved, onCancel }) {
  const editing = Boolean(product);
  const [form, setForm] = useState(() => (editing ? toForm(product) : EMPTY));
  const [baseline, setBaseline] = useState(form); // what's saved, to tell whether anything changed
  // Per-field hints shown under each input. Overall success/failure messages are toasts.
  const [problems, setProblems] = useState({});
  const [confirmLeave, setConfirmLeave] = useState(false);
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const busy = create.isPending || update.isPending;
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline);

  // Media. Files the product already has are only removed by the server after Save, so
  // Cancel never loses them. Files uploaded while this form is open are deleted as soon as
  // they're taken off again, or on Cancel.
  const deleteUpload = useDeleteUpload();
  const savedMedia = useRef(new Set(mediaOf(product)));
  const fresh = useRef(new Set());
  const uploaded = (urls) => urls.forEach((u) => fresh.current.add(u));
  const discard = (url) => {
    if (savedMedia.current.has(url)) return;
    fresh.current.delete(url);
    deleteUpload.mutate(url); // best effort: a leftover file is harmless, so no message on failure
  };
  const dropFreshUploads = () => {
    fresh.current.forEach((url) => deleteUpload.mutate(url));
    fresh.current.clear();
  };

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (key) => (e) => {
    const value = e?.target ? e.target.value : e;
    setForm((f) => ({ ...f, [key]: value }));
    setProblems((p) => ({ ...p, [key]: undefined }));
  };

  const price = Number(form.price);
  const pct = Number(form.discountPercent);
  const makeDays = Number(form.makeDays);
  const details = toLines(form.details);
  const showPreview = price > 0 && pct >= 0 && pct <= 90;

  const validate = () => {
    const p = {};
    if (!form.name.trim()) p.name = "Give the product a name.";
    if (!form.categoryId) p.categoryId = "Choose a category.";
    if (form.makeDays === "" || !Number.isInteger(makeDays) || makeDays < 1 || makeDays > MAX_MAKE_DAYS) {
      p.makeDays = `Enter how many days it takes to make, from 1 to ${MAX_MAKE_DAYS}.`;
    }
    if (!(price > 0)) p.price = "Enter a price above ₹0.";
    if (details.length > MAX_DETAILS) p.details = `Add up to ${MAX_DETAILS} highlights, one per line.`;
    else if (details.some((d) => d.length > MAX_DETAIL_LENGTH)) p.details = `Keep each highlight under ${MAX_DETAIL_LENGTH} characters.`;
    if (form.discountPercent !== "" && !(pct >= 0 && pct <= 90)) p.discountPercent = "Discount must be between 0% and 90%.";
    return p;
  };

  const submit = (e, { another = false } = {}) => {
    e?.preventDefault();
    if (busy) return;
    const p = validate();
    setProblems(p);
    if (Object.keys(p).length) {
      notify.error("Check the highlighted fields.");
      document.getElementById(`product-${Object.keys(p)[0]}`)?.focus();
      return;
    }
    const payload = {
      ...form,
      price,
      makeDays,
      details,
      badge: form.badge.trim(),
      discountPercent: form.discountPercent === "" ? 0 : pct,
    };
    const onSuccess = ({ product: saved }) => {
      savedMedia.current = new Set(mediaOf(saved));
      fresh.current.clear();
      if (another) {
        notify.success(`Saved “${saved.name}”. Add the next one.`);
        // Keep the category picked: products are usually added a few at a time per category.
        const next = { ...EMPTY, categoryId: form.categoryId };
        setBaseline(next);
        setForm(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
        document.getElementById("product-name")?.focus({ preventScroll: true });
        return;
      }
      setBaseline(form);
      notify.success(editing ? `Saved changes to “${saved.name}”.` : `Saved “${saved.name}”.`);
      onSaved(saved);
    };
    const onError = (err) => {
      setProblems(err.problems ?? {});
      notify.error(err);
    };
    if (editing) update.mutate({ id: product.id, ...payload }, { onSuccess, onError });
    else create.mutate(payload, { onSuccess, onError });
  };

  const cancel = () => {
    if (dirty) setConfirmLeave(true);
    else onCancel();
  };

  const noCategories = categories.length === 0;

  return (
    <form onSubmit={submit} noValidate aria-labelledby={labelledBy} className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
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
          hint={noCategories ? "Add a category on the Categories page first." : undefined}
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

        <Field
          id="product-makeDays"
          label="Time to make"
          hint="Days to make one after it's ordered, before shipping."
          error={problems.makeDays}
        >
          <div className="relative">
            <input
              id="product-makeDays"
              type="number"
              inputMode="numeric"
              min="1"
              max={MAX_MAKE_DAYS}
              step="1"
              value={form.makeDays}
              onChange={set("makeDays")}
              placeholder="e.g. 3"
              aria-invalid={!!problems.makeDays}
              className={`${inputClass(problems.makeDays)} h-11 pr-14`}
            />
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-sm text-ink-soft">
              {makeDays === 1 ? "day" : "days"}
            </span>
          </div>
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

        <Field
          id="product-details"
          label="Highlights"
          hint={`Optional. One per line, up to ${MAX_DETAILS}. Shown as bullet points on the product page.`}
          error={problems.details}
          className="sm:col-span-2"
        >
          <textarea
            id="product-details"
            rows={3}
            value={form.details}
            onChange={set("details")}
            placeholder={"Silk thread, ties to any wrist\nComes with roli, chawal and a card"}
            aria-invalid={!!problems.details}
            className={`${inputClass(problems.details)} py-2.5`}
          />
        </Field>

        <Field id="product-badge" label="Tag" hint="Optional. A small label on the photo, like New or Favourite." error={problems.badge}>
          <input
            id="product-badge"
            list="product-badge-options"
            maxLength={MAX_BADGE_LENGTH}
            value={form.badge}
            onChange={set("badge")}
            placeholder="e.g. New"
            aria-invalid={!!problems.badge}
            className={`${inputClass(problems.badge)} h-11`}
          />
          <datalist id="product-badge-options">
            <option value="New" />
            <option value="Favourite" />
            <option value="Made to order" />
          </datalist>
        </Field>

        <div className="sm:pt-7">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
              className="mt-1 h-4 w-4 accent-[var(--brand)]"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Feature on the home page</span>
              <span className="block text-sm text-ink-soft">Shown first in Featured pieces.</span>
            </span>
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="mt-1 h-4 w-4 accent-[var(--brand)]"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Show in the shop</span>
              <span className="block text-sm text-ink-soft">
                Untick to hide it from customers without deleting it, e.g. out of season.
              </span>
            </span>
          </label>
        </div>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-ink">Photos</p>
          <ImageUploader
            value={form.images}
            onChange={set("images")}
            onUploaded={uploaded}
            onDiscard={discard}
            error={problems.images}
          />
        </div>

        <div className="sm:col-span-2">
          <p className="mb-1.5 text-sm font-medium text-ink">
            Video <span className="font-normal text-ink-soft">(optional)</span>
          </p>
          <VideoUploader
            value={form.video}
            onChange={set("video")}
            onUploaded={uploaded}
            onDiscard={discard}
            error={problems.video}
          />
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-end">
        <button type="button" onClick={cancel} disabled={busy} className="btn btn-quiet disabled:opacity-60">
          Cancel
        </button>
        {!editing && (
          <button
            type="button"
            onClick={() => submit(null, { another: true })}
            disabled={busy}
            className="btn btn-quiet disabled:opacity-60"
          >
            Save and add another
          </button>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary min-w-40 disabled:opacity-60">
          {busy ? "Saving…" : editing ? "Save changes" : "Save product"}
        </button>
      </div>

      <ConfirmDialog
        open={confirmLeave}
        title="Discard your changes?"
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        danger
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          setConfirmLeave(false);
          dropFreshUploads();
          onCancel();
        }}
      >
        {editing ? "The product stays as it was before you started editing." : "This product won't be saved."}
      </ConfirmDialog>
    </form>
  );
}
