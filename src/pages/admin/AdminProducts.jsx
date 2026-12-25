import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useOutletContext, useSearchParams } from "react-router";
import { ImageOff, Pencil, Plus, Search, Trash2 } from "lucide-react";

import { MAX_PAGE_SIZE, useCategoryOptions, useDeleteProduct, useProducts, useSetProductVisibility } from "@/api/admin.js";
import { imageUrl } from "@/lib/media.js";
import { notify } from "@/lib/toast.js";
import { formatDays, formatPrice } from "@/lib/format.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import ConfirmDialog from "@/components/admin/ConfirmDialog.jsx";
import Pagination from "@/components/common/Pagination.jsx";
import { inputClass } from "@/components/admin/inputClass.js";

const STATUSES = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "hidden", label: "Hidden" },
];

// Desktop columns: photo, name, category, price, time to make, shop status, actions.
const COLUMNS = "lg:grid-cols-[2.75rem_minmax(0,2.2fr)_minmax(0,1fr)_7rem_6rem_7.5rem_4.75rem]";

function Thumb({ product }) {
  const src = product.images[0];
  return src ? (
    <img
      src={imageUrl(src, { width: 88, height: 88 })}
      alt=""
      loading="lazy"
      className={`h-11 w-11 rounded-lg object-cover ${product.isActive ? "" : "opacity-50 grayscale"}`}
    />
  ) : (
    <span className="grid h-11 w-11 place-items-center rounded-lg bg-surface text-ink-soft" title="No photo">
      <ImageOff className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">No photo</span>
    </span>
  );
}

function Chip({ children, tone = "soft" }) {
  const tones = {
    soft: "bg-brand-soft text-brand-deep",
    quiet: "bg-surface text-ink-soft ring-1 ring-line",
    hidden: "bg-ink/80 text-white",
  };
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

function VisibilitySwitch({ product, onToggle, className = "" }) {
  const on = product.isActive;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Show ${product.name} in the shop`}
      onClick={() => onToggle(product)}
      className={`flex items-center gap-2 rounded-full py-1 pr-2 text-sm ${className}`}
    >
      <span aria-hidden="true" className={`relative block h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-brand" : "bg-ink-soft/35"}`}>
        <span
          className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${on ? "translate-x-[1.125rem]" : "translate-x-0.5"}`}
        />
      </span>
      <span className={on ? "text-ink" : "text-ink-soft"}>{on ? "Live" : "Hidden"}</span>
    </button>
  );
}

function SkeletonRows() {
  return Array.from({ length: 5 }).map((_, i) => (
    <li key={i} className="flex items-center gap-4 px-5 py-2" aria-hidden="true">
      <span className="h-11 w-11 animate-pulse rounded-lg bg-surface" />
      <span className="h-4 w-1/3 animate-pulse rounded bg-surface" />
    </li>
  ));
}

export default function AdminProducts() {
  useDocumentTitle("Products");
  const { admin } = useOutletContext();
  const location = useLocation();
  const categoriesQuery = useCategoryOptions();
  const categories = categoriesQuery.data ?? [];
  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? "No category";

  // Filters and the page number live in the address, so coming back from an edit keeps them.
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const status = params.get("status") ?? "all";
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, Number.parseInt(params.get("limit"), 10) || 20));
  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const isDefault = value === "all" || (key === "page" && value === 1) || (key === "limit" && value === 20);
        if (value && !isDefault) next.set(key, String(value));
        else next.delete(key);
        if (key !== "page") next.delete("page"); // new filters or page size start from the first page
        return next;
      },
      { replace: true }
    );

  // The server does the searching; wait for a pause in typing before asking it.
  const search = useDebouncedValue(q.trim(), 300);
  const productsQuery = useProducts({ page, limit, q: search, category, status });
  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;
  const totals = productsQuery.data?.totals;

  // Past the last page (e.g. its last product was just deleted): go to the last page there is.
  useEffect(() => {
    if (pagination && !productsQuery.isPlaceholderData && page > pagination.totalPages) setParam("page", pagination.totalPages);
  });

  // The list scrolls on its own; a new page or filter starts at its top.
  const listRef = useRef(null);
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
  }, [page, limit, search, category, status]);
  const goToPage = (next) => setParam("page", next);

  const visibility = useSetProductVisibility();
  const toggle = (p) =>
    visibility.mutate(
      { id: p.id, isActive: !p.isActive },
      {
        onSuccess: ({ product }) =>
          notify.success(product.isActive ? `“${product.name}” is back in the shop.` : `“${product.name}” is hidden from the shop.`),
        onError: notify.error,
      }
    );

  const [toDelete, setToDelete] = useState(null);
  const remove = useDeleteProduct();
  const confirmDelete = () =>
    remove.mutate(toDelete.id, {
      onSuccess: () => {
        notify.success(`Deleted “${toDelete.name}”.`);
        setToDelete(null);
      },
      onError: notify.error,
    });

  // Pages opened from here come back to this exact list (filters included).
  const back = { back: `${location.pathname}${location.search}` };

  return (
    <AdminLayout admin={admin} fit>
      <div className="container-x flex min-h-0 flex-1 flex-col pt-4 pb-3 lg:pt-5 lg:pb-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
            <h1 className="text-[1.375rem]">Products</h1>
            {totals && (
              <p className="text-sm text-ink-soft">
                {totals.all} {totals.all === 1 ? "product" : "products"}, {totals.live} in the shop
              </p>
            )}
          </div>
          <Link to="/admin/products/new" state={back} className="btn btn-primary min-h-9 shrink-0 px-4 text-sm">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add product
          </Link>
        </div>

        <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          <div className="relative md:max-w-xs md:flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <input
              id="product-search"
              type="search"
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
              placeholder="Search by name"
              className={`${inputClass(false)} h-10 pl-10`}
            />
          </div>
          <label htmlFor="product-category-filter" className="sr-only">
            Category
          </label>
          <select
            id="product-category-filter"
            value={category}
            onChange={(e) => setParam("category", e.target.value)}
            className={`${inputClass(false)} h-10 md:w-56`}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.productCount})
              </option>
            ))}
          </select>
          <div role="group" aria-label="Shop status" className="flex rounded-full border border-line bg-white p-1">
            {STATUSES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={status === s.id}
                onClick={() => setParam("status", s.id)}
                className={`flex-1 rounded-full px-4 py-1 text-sm font-medium transition-colors md:flex-none ${
                  status === s.id ? "bg-ink text-white" : "text-ink-soft hover:text-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <section
          ref={listRef}
          aria-label="Product list"
          aria-busy={productsQuery.isFetching}
          className={`relative mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-white transition-opacity ${productsQuery.isPlaceholderData ? "opacity-60" : ""}`}
        >
          <div className={`sticky top-0 z-10 hidden gap-x-4 border-b border-line bg-[color-mix(in_oklab,var(--surface)_60%,white)] px-5 py-2 text-xs font-medium text-ink-soft lg:grid ${COLUMNS}`} aria-hidden="true">
            <span />
            <span>Product</span>
            <span>Category</span>
            <span className="text-right">Price</span>
            <span>Time to make</span>
            <span>In the shop</span>
            <span />
          </div>

          {productsQuery.isError ? (
            <div className="px-5 py-10 text-center" role="alert">
              <p className="text-ink">{productsQuery.error.message}</p>
              <button onClick={() => productsQuery.refetch()} disabled={productsQuery.isFetching} className="btn btn-quiet mt-4 disabled:opacity-60">
                {productsQuery.isFetching ? "Trying…" : "Try again"}
              </button>
            </div>
          ) : productsQuery.isPending ? (
            <ul aria-busy="true">
              <SkeletonRows />
            </ul>
          ) : totals?.all === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="font-medium text-ink">No products yet.</p>
              <p className="mt-1 text-ink-soft">Add your first product and it'll show up here.</p>
              <Link to="/admin/products/new" state={back} className="btn btn-primary mt-5">
                <Plus className="h-4 w-4" aria-hidden="true" /> Add product
              </Link>
            </div>
          ) : !products.length ? (
            <div className="px-5 py-12 text-center">
              <p className="font-medium text-ink">No products match these filters.</p>
              <button onClick={() => setParams({}, { replace: true })} className="btn btn-quiet mt-4">
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {products.map((p) => {
                const edit = `/admin/products/${p.id}`;
                return (
                  <li key={p.id} className={`grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-1.5 sm:px-5 lg:gap-x-4 ${COLUMNS}`}>
                    <Link to={edit} state={back} tabIndex={-1} aria-hidden="true">
                      <Thumb product={p} />
                    </Link>
                    <div className="min-w-0">
                      <Link to={edit} state={back} className="line-clamp-1 text-[0.9375rem] font-medium leading-snug text-ink hover:underline">
                        {p.name}
                      </Link>
                      <div className="flex flex-wrap items-center gap-1.5 empty:hidden">
                        {!p.isActive && (
                          <span className="lg:hidden">
                            <Chip tone="hidden">Hidden</Chip>
                          </span>
                        )}
                        {p.featured && <Chip>Featured</Chip>}
                        {p.badge && <Chip tone="quiet">{p.badge}</Chip>}
                        {p.video && <Chip tone="quiet">Video</Chip>}
                      </div>
                      <p className="truncate text-[0.8125rem] text-ink-soft lg:hidden">
                        {categoryName(p.category)}, {formatPrice(p.sellingPrice)}, ready in {formatDays(p.makeDays)}
                      </p>
                    </div>
                    <p className="hidden truncate text-sm text-ink-soft lg:block">{categoryName(p.category)}</p>
                    <div className="hidden text-right text-sm tabular-nums lg:block">
                      <p className="font-semibold text-ink">{formatPrice(p.sellingPrice)}</p>
                      {p.discountPercent > 0 && (
                        <p className="text-xs text-ink-soft">
                          <s>{formatPrice(p.price)}</s> {Math.round(p.discountPercent)}% off
                        </p>
                      )}
                    </div>
                    <p className="hidden text-sm text-ink-soft lg:block">{formatDays(p.makeDays)}</p>
                    <VisibilitySwitch product={p} onToggle={toggle} className="hidden lg:flex" />
                    <div className="flex justify-end gap-1">
                      <Link
                        to={edit}
                        state={back}
                        aria-label={`Edit ${p.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-surface"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setToDelete(p)}
                        aria-label={`Delete ${p.name}`}
                        className="grid h-9 w-9 place-items-center rounded-full text-ink-soft hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        {pagination && products.length > 0 && (
          <Pagination
            pagination={pagination}
            noun={["product", "products"]}
            onPageChange={goToPage}
            onLimitChange={(n) => setParam("limit", n)}
            busy={productsQuery.isPlaceholderData}
            className="mt-3 shrink-0"
          />
        )}
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete ? `Delete “${toDelete.name}”?` : ""}
        confirmLabel="Delete product"
        danger
        busy={remove.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={confirmDelete}
      >
        <p>This removes it from the shop and the database, along with its photos and video. It can't be undone.</p>
        <p className="mt-2">To take it off the shop for a while, hide it instead.</p>
      </ConfirmDialog>
    </AdminLayout>
  );
}
