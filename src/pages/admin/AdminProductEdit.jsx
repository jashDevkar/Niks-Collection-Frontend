import { useState } from "react";
import { Link, useLocation, useNavigate, useOutletContext, useParams } from "react-router";
import { useCategoryOptions, useDeleteProduct, useProduct } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import BackLink from "@/components/admin/BackLink.jsx";
import ConfirmDialog from "@/components/admin/ConfirmDialog.jsx";
import ProductForm from "@/components/admin/ProductForm.jsx";
import Spinner from "@/components/common/Spinner.jsx";

export default function AdminProductEdit() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const navigate = useNavigate();
  const back = useLocation().state?.back ?? "/admin/products";
  const productQuery = useProduct(id);
  const categoriesQuery = useCategoryOptions();
  const product = productQuery.data;
  useDocumentTitle(product ? `Edit ${product.name}` : "Edit product");

  const [confirmDelete, setConfirmDelete] = useState(false);
  const remove = useDeleteProduct();
  const deleteProduct = () =>
    remove.mutate(id, {
      onSuccess: () => {
        notify.success(`Deleted “${product.name}”.`);
        navigate(back);
      },
      onError: (error) => {
        setConfirmDelete(false);
        notify.error(error);
      },
    });

  let body;
  if (productQuery.isError && !product) {
    body =
      productQuery.error.status === 404 ? (
        <div className="rounded-2xl border border-line bg-white p-8 text-center">
          <p className="font-medium text-ink">This product no longer exists.</p>
          <p className="mt-1 text-ink-soft">It may have been deleted.</p>
          <Link to="/admin/products" className="btn btn-quiet mt-5">
            Back to products
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-white p-8 text-center" role="alert">
          <p className="text-ink">{productQuery.error.message}</p>
          <button onClick={() => productQuery.refetch()} disabled={productQuery.isFetching} className="btn btn-quiet mt-4 disabled:opacity-60">
            {productQuery.isFetching ? "Trying…" : "Try again"}
          </button>
        </div>
      );
  } else if (!product || categoriesQuery.isPending) {
    body = (
      <div className="grid place-items-center py-16">
        <Spinner color="border-brand" />
      </div>
    );
  } else {
    body = (
      <>
        <ProductForm
          key={product.id}
          product={product}
          categories={categoriesQuery.data ?? []}
          labelledBy="page-heading"
          onSaved={() => navigate(back)}
          onCancel={() => navigate(back)}
        />

        <section aria-labelledby="delete-heading" className="mt-6 rounded-2xl border border-red-200 bg-white p-6 sm:p-8">
          <h2 id="delete-heading" className="text-[1.15rem]">
            Delete this product
          </h2>
          <p className="mt-1 text-[0.95rem] text-ink-soft">
            Removes it from the shop and the database, with its photos and video. To take it off the shop for a while,
            untick “Show in the shop” instead.
          </p>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="btn mt-4 border border-red-300 text-red-700 hover:bg-red-50"
          >
            Delete product
          </button>
        </section>

        <ConfirmDialog
          open={confirmDelete}
          title={`Delete “${product.name}”?`}
          confirmLabel="Delete product"
          danger
          busy={remove.isPending}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={deleteProduct}
        >
          This can't be undone. Any changes above that you haven't saved are lost too.
        </ConfirmDialog>
      </>
    );
  }

  return (
    <AdminLayout admin={admin}>
      <div className="container-x py-8 lg:py-10">
        <div className="mx-auto max-w-3xl">
          <BackLink to={back} />
          <h1 id="page-heading" className="mt-3 text-[clamp(1.75rem,3vw,2.25rem)]">
            Edit product
          </h1>
          {product && <p className="mt-1 text-ink-soft">{product.name}</p>}
          <div className="mt-6">{body}</div>
        </div>
      </div>
    </AdminLayout>
  );
}
