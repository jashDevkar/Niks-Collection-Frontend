import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router";
import { ImageOff, Pencil, Trash2 } from "lucide-react";

import { MAX_PAGE_SIZE, useCategories, useCreateCategory, useDeleteCategory, useDeleteUpload, useUpdateCategory } from "@/api/admin.js";
import { imageUrl } from "@/lib/media.js";
import PhotoPicker from "@/components/admin/PhotoPicker.jsx";
import { notify } from "@/lib/toast.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import ConfirmDialog from "@/components/admin/ConfirmDialog.jsx";
import Pagination from "@/components/common/Pagination.jsx";
import Field from "@/components/admin/Field.jsx";
import { inputClass } from "@/components/admin/inputClass.js";

const EMPTY = { name: "", description: "", image: null, hoverImage: null };
const toForm = (c) => ({ name: c.name, description: c.description ?? "", image: c.image ?? null, hoverImage: c.hoverImage ?? null });
const toBody = (v) => ({ name: v.name.trim(), description: v.description.trim(), image: v.image, hoverImage: v.hoverImage });

// Photos uploaded in a form but not saved yet. Those are deleted from Cloudinary when they're
// replaced or removed, when the form is cancelled, and when it closes without saving.
// Photos the category already had are left alone: the server deletes them once the change is saved.
function useFreshUploads() {
  const fresh = useRef(new Set());
  const { mutate: deleteUpload } = useDeleteUpload();
  const track = useCallback((url) => fresh.current.add(url), []);
  const discard = useCallback((url) => fresh.current.delete(url) && deleteUpload(url), [deleteUpload]);
  const dropAll = useCallback(() => {
    fresh.current.forEach((url) => deleteUpload(url));
    fresh.current.clear();
  }, [deleteUpload]);
  const keep = useCallback(() => fresh.current.clear(), []);
  useEffect(() => dropAll, [dropAll]);
  return { track, discard, dropAll, keep };
}

// Name, description and tile photos, used for adding and for editing.
function CategoryFields({ idPrefix, value, onChange, error, uploads }) {
  const photo = (key) => ({
    value: value[key],
    onChange: (url) => onChange({ ...value, [key]: url }),
    onUploaded: uploads.track,
    onDiscard: uploads.discard,
  });
  return (
    <>
      <Field id={`${idPrefix}-name`} label="Name" error={error}>
        <input
          id={`${idPrefix}-name`}
          value={value.name}
          onChange={(e) => onChange({ ...value, name: e.target.value })}
          placeholder="e.g. Rakhis"
          maxLength={60}
          aria-invalid={!!error}
          className={`${inputClass(error)} h-11`}
        />
      </Field>
      <Field id={`${idPrefix}-desc`} label="Short description" hint="Optional. Shown on the category's tile in the shop.">
        <textarea
          id={`${idPrefix}-desc`}
          rows={2}
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
          className={`${inputClass(false)} py-2.5`}
        />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <PhotoPicker id={`${idPrefix}-image`} label="Tile photo" hint="Shown on the home page. Portrait (3:4) looks best." {...photo("image")} />
        <PhotoPicker id={`${idPrefix}-hover`} label="Hover photo" hint="Optional. Shows when someone points at the tile." {...photo("hoverImage")} />
      </div>
      {!value.image && <p className="text-xs text-ink-soft">Without a tile photo, the home page shows the cover photo of one of its products.</p>}
    </>
  );
}

function TileThumb({ category }) {
  return category.image ? (
    <img src={imageUrl(category.image, { width: 96, height: 128 })} alt="" className="h-16 w-12 shrink-0 rounded-md object-cover" />
  ) : (
    <span className="grid h-16 w-12 shrink-0 place-items-center rounded-md bg-surface text-ink-soft" title="No tile photo">
      <ImageOff className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">No tile photo</span>
    </span>
  );
}

function AddCategory() {
  const [value, setValue] = useState(EMPTY);
  const [error, setError] = useState("");
  const create = useCreateCategory();
  const uploads = useFreshUploads();

  const submit = (e) => {
    e.preventDefault();
    if (create.isPending) return;
    if (!value.name.trim()) return setError("Give the category a name.");
    setError("");
    create.mutate(toBody(value), {
        onSuccess: ({ category }) => {
          uploads.keep();
          notify.success(`Added “${category.name}”.`);
          setValue(EMPTY);
        },
        onError: notify.error,
    });
  };

  return (
    <section aria-labelledby="add-category-heading" className="rounded-2xl border border-line bg-white p-6">
      <h2 id="add-category-heading" className="text-[1.25rem]">
        Add a category
      </h2>
      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <CategoryFields
          idPrefix="new-category"
          value={value}
          onChange={(v) => {
            setValue(v);
            setError("");
          }}
          error={error}
          uploads={uploads}
        />
        <button type="submit" disabled={create.isPending} className="btn btn-primary w-full disabled:opacity-60">
          {create.isPending ? "Adding…" : "Add category"}
        </button>
      </form>
    </section>
  );
}

function CategoryRow({ category, count, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(() => toForm(category));
  const [error, setError] = useState("");
  const update = useUpdateCategory();
  const uploads = useFreshUploads();

  const startEditing = () => {
    setValue(toForm(category));
    setError("");
    setEditing(true);
  };

  const save = (e) => {
    e.preventDefault();
    if (update.isPending) return;
    if (!value.name.trim()) return setError("Give the category a name.");
    update.mutate(
      { id: category.id, ...toBody(value) },
      {
        onSuccess: ({ category: saved }) => {
          uploads.keep();
          notify.success(`Saved “${saved.name}”.`);
          setEditing(false);
        },
        onError: notify.error,
      }
    );
  };

  if (editing) {
    return (
      <li className="px-5 py-4">
        <form onSubmit={save} noValidate className="space-y-3" aria-label={`Edit ${category.name}`}>
          <CategoryFields idPrefix={`category-${category.id}`} value={value} onChange={setValue} error={error} uploads={uploads} />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                uploads.dropAll();
                setEditing(false);
              }}
              disabled={update.isPending} className="btn btn-quiet min-h-10 disabled:opacity-60">
              Cancel
            </button>
            <button type="submit" disabled={update.isPending} className="btn btn-primary min-h-10 disabled:opacity-60">
              {update.isPending ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-4 px-5 py-4">
      <TileThumb category={category} />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-ink">{category.name}</p>
        {category.description && <p className="mt-0.5 text-sm text-ink-soft">{category.description}</p>}
        <Link to={`/admin/products?category=${category.id}`} className="mt-1 inline-block text-sm font-medium text-brand hover:underline">
          {count} {count === 1 ? "product" : "products"}
        </Link>
      </div>
      <div className="flex shrink-0 gap-1">
        <button
          type="button"
          onClick={startEditing}
          aria-label={`Edit ${category.name}`}
          className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-surface"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(category, count)}
          aria-label={`Delete ${category.name}`}
          className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

export default function AdminCategories() {
  useDocumentTitle("Categories");
  const { admin } = useOutletContext();
  // Page and page size live in the address, like the products list.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, Number.parseInt(params.get("limit"), 10) || 20));
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const isDefault = (key === "page" && value === 1) || (key === "limit" && value === 20);
        if (isDefault) next.delete(key);
        else next.set(key, String(value));
        if (key === "limit") next.delete("page");
        return next;
      },
      { replace: true }
    );

  const categoriesQuery = useCategories({ page, limit });
  const categories = categoriesQuery.data?.categories ?? [];
  const pagination = categoriesQuery.data?.pagination;

  // Past the last page (e.g. its last category was just deleted): go to the last page there is.
  useEffect(() => {
    if (pagination && !categoriesQuery.isPlaceholderData && page > pagination.totalPages) setParam("page", pagination.totalPages);
  });

  const [toDelete, setToDelete] = useState(null); // { category, count }
  const remove = useDeleteCategory();
  const confirmDelete = () =>
    remove.mutate(toDelete.category.id, {
      onSuccess: () => {
        notify.success(`Deleted “${toDelete.category.name}”.`);
        setToDelete(null);
      },
      onError: (error) => {
        setToDelete(null);
        notify.error(error);
      },
    });
  const blocked = toDelete?.count > 0;

  return (
    <AdminLayout admin={admin}>
      <div className="container-x pt-4 pb-8 lg:pt-5">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h1 className="text-[1.375rem]">Categories</h1>
          {pagination && (
            <p className="text-sm text-ink-soft">
              {pagination.total} {pagination.total === 1 ? "category" : "categories"}
            </p>
          )}
        </div>

        <div className="mt-3 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0">
          <section
            aria-label="Saved categories"
            aria-busy={categoriesQuery.isFetching}
            className={`overflow-hidden rounded-2xl border border-line bg-white transition-opacity ${categoriesQuery.isPlaceholderData ? "opacity-60" : ""}`}
          >
            {categoriesQuery.isError ? (
              <div className="px-5 py-10 text-center" role="alert">
                <p className="text-ink">{categoriesQuery.error.message}</p>
                <button onClick={() => categoriesQuery.refetch()} disabled={categoriesQuery.isFetching} className="btn btn-quiet mt-4 disabled:opacity-60">
                  {categoriesQuery.isFetching ? "Trying…" : "Try again"}
                </button>
              </div>
            ) : categoriesQuery.isPending ? (
              <p className="px-5 py-8 text-ink-soft">Loading…</p>
            ) : categories.length ? (
              <ul className="divide-y divide-line">
                {categories.map((c) => (
                  <CategoryRow key={c.id} category={c} count={c.productCount} onDelete={(category, count) => setToDelete({ category, count })} />
                ))}
              </ul>
            ) : (
              <p className="px-5 py-8 text-ink-soft">No categories yet. Add your first one.</p>
            )}
          </section>
          {pagination && categories.length > 0 && (
            <Pagination
              pagination={pagination}
              noun={["category", "categories"]}
              onPageChange={(n) => setParam("page", n)}
              onLimitChange={(n) => setParam("limit", n)}
              busy={categoriesQuery.isPlaceholderData}
            />
          )}
          </div>

          <div className="lg:sticky lg:top-24">
            <AddCategory />
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={blocked ? `“${toDelete.category.name}” still has products` : toDelete ? `Delete “${toDelete.category.name}”?` : ""}
        confirmLabel="Delete category"
        cancelLabel={blocked ? "OK" : "Cancel"}
        danger
        busy={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={blocked ? undefined : confirmDelete}
      >
        {blocked
          ? `Move its ${toDelete.count} ${toDelete.count === 1 ? "product" : "products"} to another category, or delete ${toDelete.count === 1 ? "it" : "them"}, before deleting the category.`
          : "Its name and description are removed. It has no products."}
      </ConfirmDialog>
    </AdminLayout>
  );
}
