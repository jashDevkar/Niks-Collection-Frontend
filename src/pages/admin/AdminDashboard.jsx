import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router";

import { adminApi, assetUrl } from "@/lib/adminApi";
import { formatPrice } from "@/data/catalog";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import CategoryPanel from "@/components/admin/CategoryPanel.jsx";
import ProductForm from "@/components/admin/ProductForm.jsx";

export default function AdminDashboard() {
  useDocumentTitle("Dashboard");
  const { admin } = useOutletContext();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  // Products saved in this visit. The dashboard doesn't load existing products yet.
  const [added, setAdded] = useState([]);

  const fetchCategories = useCallback(
    () =>
      adminApi
        .listCategories()
        .then(({ categories }) => setCategories(categories))
        .catch((err) => setLoadError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const retryCategories = () => {
    setLoading(true);
    setLoadError("");
    fetchCategories();
  };

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? "";

  return (
    <AdminLayout admin={admin}>
      <div className="container-x py-10 lg:py-12">
        <h1 className="text-[clamp(2.2rem,4vw,3rem)]">Dashboard</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">
          Products and categories you add here are saved to the database. The shop will start showing them once we
          connect it.
        </p>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <ProductForm categories={categories} onSaved={(p) => setAdded((list) => [p, ...list])} />

            {added.length > 0 && (
              <section aria-labelledby="added-heading" className="rounded-2xl border border-line bg-white p-6">
                <h2 id="added-heading" className="text-[1.6rem]">
                  Added this session
                </h2>
                <ul className="mt-4 divide-y divide-line">
                  {added.map((p) => {
                    return (
                      <li key={p.id} className="flex items-center gap-4 py-3">
                        {p.images[0] ? (
                          <img src={assetUrl(p.images[0])} alt="" className="h-14 w-14 rounded-lg object-cover" />
                        ) : (
                          <span className="grid h-14 w-14 place-items-center rounded-lg bg-surface text-xs text-ink-soft">
                            No photo
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{p.name}</p>
                          <p className="text-sm text-ink-soft">{categoryName(p.category)}</p>
                        </div>
                        <div className="text-right text-sm">
                          <p className="font-semibold">{formatPrice(p.sellingPrice)}</p>
                          {p.discountPercent > 0 && (
                            <p className="text-ink-soft">
                              <s>{formatPrice(p.price)}</s> ({p.discountPercent}% off)
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>

          <div className="lg:sticky lg:top-24">
            <CategoryPanel
              categories={categories}
              loading={loading}
              loadError={loadError}
              onRetry={retryCategories}
              onCreated={(c) => setCategories((list) => [...list, c].sort((a, b) => a.name.localeCompare(b.name)))}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
