import { useLocation, useNavigate, useOutletContext } from "react-router";
import { useCategoryOptions } from "@/api/admin.js";
import useDocumentTitle from "@/hooks/useDocumentTitle";
import AdminLayout from "@/components/admin/AdminLayout.jsx";
import BackLink from "@/components/admin/BackLink.jsx";
import ProductForm from "@/components/admin/ProductForm.jsx";
import Spinner from "@/components/common/Spinner.jsx";

export default function AdminProductNew() {
  useDocumentTitle("Add product");
  const { admin } = useOutletContext();
  const navigate = useNavigate();
  const back = useLocation().state?.back ?? "/admin/products";
  const categoriesQuery = useCategoryOptions();

  return (
    <AdminLayout admin={admin}>
      <div className="container-x py-8 lg:py-10">
        <div className="mx-auto max-w-3xl">
          <BackLink to={back} />
          <h1 id="page-heading" className="mt-3 text-[clamp(1.75rem,3vw,2.25rem)]">
            Add product
          </h1>
          <div className="mt-6">
            {categoriesQuery.isPending ? (
              <div className="grid place-items-center py-16">
                <Spinner color="border-brand" />
              </div>
            ) : (
              <ProductForm
                categories={categoriesQuery.data ?? []}
                labelledBy="page-heading"
                onSaved={() => navigate(back)}
                onCancel={() => navigate(back)}
              />
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
