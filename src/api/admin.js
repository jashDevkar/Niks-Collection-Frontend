// Admin panel: login, session, categories, products, photo uploads.
import { useCallback } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./client.js";

const TOKEN_KEY = "niks-admin-token";

export const adminToken = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const adminKeys = {
  all: ["admin"],
  me: ["admin", "me"],
  categories: ["admin", "categories"], // everything below
  categoryList: (filters) => ["admin", "categories", "list", filters],
  categoryOptions: ["admin", "categories", "options"],
  products: ["admin", "products"], // everything below
  productLists: ["admin", "products", "list"],
  productList: (filters) => ["admin", "products", "list", filters],
  product: (id) => ["admin", "products", "detail", id],
};

// Builds "?page=2&q=…" from the filters, leaving out empty ones and the defaults.
function queryString(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === "" || (key === "status" && value === "all") || (key === "page" && value === 1)) continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

async function adminRequest(path, options = {}) {
  const token = adminToken.get();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  // Each call below resolves to the reply's `data` (see api/client.js).
  try {
    return await apiRequest(path, { ...options, headers });
  } catch (error) {
    // Expired or revoked session: forget the token (the login itself returns 401 for a wrong password).
    if (error.status === 401 && path !== "/admin/login") adminToken.clear();
    throw error;
  }
}

export const adminApi = {
  login: ({ email, password }) => adminRequest("/admin/login", { method: "POST", body: { email, password } }),
  me: () => adminRequest("/admin/me"),
  // filters: { page, limit } → { categories, pagination }
  listCategories: (filters, { signal } = {}) => adminRequest(`/admin/categories${queryString(filters)}`, { signal }),
  createCategory: (category) => adminRequest("/admin/categories", { method: "POST", body: category }),
  updateCategory: ({ id, ...category }) => adminRequest(`/admin/categories/${id}`, { method: "PUT", body: category }),
  deleteCategory: (id) => adminRequest(`/admin/categories/${id}`, { method: "DELETE" }),
  // filters: { page, limit, q, category, status } → { products, pagination, totals }
  listProducts: (filters, { signal } = {}) => adminRequest(`/admin/products${queryString(filters)}`, { signal }),
  getProduct: (id) => adminRequest(`/admin/products/${id}`),
  createProduct: (product) => adminRequest("/admin/products", { method: "POST", body: product }),
  updateProduct: ({ id, ...product }) => adminRequest(`/admin/products/${id}`, { method: "PUT", body: product }),
  setProductVisibility: ({ id, isActive }) =>
    adminRequest(`/admin/products/${id}/visibility`, { method: "PATCH", body: { isActive } }),
  deleteProduct: (id) => adminRequest(`/admin/products/${id}`, { method: "DELETE" }),
  // purpose: "product" or "category" (category photos are kept in their own Cloudinary folder)
  uploadImages: (files, { purpose = "product" } = {}) => {
    const form = new FormData();
    files.forEach((f) => form.append("images", f));
    return adminRequest(`/admin/uploads?for=${purpose}`, { method: "POST", form });
  },
  uploadVideo: (file) => {
    const form = new FormData();
    form.append("video", file);
    return adminRequest("/admin/uploads/video", { method: "POST", form });
  },
  deleteUpload: (url) => adminRequest(`/admin/uploads?url=${encodeURIComponent(url)}`, { method: "DELETE" }),
};



// ---- Session ----

export function useAdminLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.login,
    onSuccess: ({ token, admin }) => {
      adminToken.set(token);
      qc.removeQueries({ queryKey: adminKeys.all }); // nothing cached from a previous admin
      qc.setQueryData(adminKeys.me, { admin }); // the dashboard guard needn't ask again
    },
  });
}

// Confirms the stored token still belongs to an admin.
export const useAdminMe = ({ enabled }) =>
  useQuery({
    queryKey: adminKeys.me,
    queryFn: () =>
      adminApi.me().catch((error) => {
        adminToken.clear(); // any failure: drop the token so the login page doesn't bounce back here
        throw error;
      }),
    enabled,
    retry: false,
    staleTime: 5 * 60_000,
  });

export function useAdminLogout() {
  const qc = useQueryClient();
  return useCallback(() => {
    adminToken.clear();
    qc.removeQueries({ queryKey: adminKeys.all });
  }, [qc]);
}

// ---- Catalogue ----

// Largest page the server gives (server/utils/paginate.js MAX_LIMIT).
export const MAX_PAGE_SIZE = 100;

// One page of categories for the Categories screen. data: { categories, pagination }
export const useCategories = (filters) =>
  useQuery({
    queryKey: adminKeys.categoryList(filters),
    queryFn: ({ signal }) => adminApi.listCategories(filters, { signal }),
    placeholderData: keepPreviousData,
  });

// Categories for dropdowns (product form, product filter): the largest page, A to Z.
export const useCategoryOptions = () =>
  useQuery({
    queryKey: adminKeys.categoryOptions,
    queryFn: ({ signal }) => adminApi.listCategories({ limit: MAX_PAGE_SIZE }, { signal }).then((d) => d.categories),
  });

// After any category change, reload every cached page and the dropdowns
// (a new or renamed category can move to another page).
function useCategoryChange() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: adminKeys.categories }), [qc]);
}

export function useCreateCategory() {
  return useMutation({ mutationFn: adminApi.createCategory, onSuccess: useCategoryChange() });
}

export function useUpdateCategory() {
  return useMutation({ mutationFn: adminApi.updateCategory, onSuccess: useCategoryChange() });
}

export function useDeleteCategory() {
  return useMutation({ mutationFn: adminApi.deleteCategory, onSuccess: useCategoryChange() });
}

// Products: the list comes from the server a page at a time, filtered there.
// Each page and filter mix is cached separately; after a change, the lists reload.

// filters: { page, q, category, status }. data: { products, pagination, totals }
// The previous page stays on screen while the next one loads, so the table doesn't flash empty.
export const useProducts = (filters) =>
  useQuery({
    queryKey: adminKeys.productList(filters),
    queryFn: ({ signal }) => adminApi.listProducts(filters, { signal }),
    placeholderData: keepPreviousData,
  });

// Every product sitting in a cached list page.
const cachedProducts = (qc) =>
  qc.getQueriesData({ queryKey: adminKeys.productLists }).flatMap(([, data]) => data?.products ?? []);

export function useProduct(id) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: adminKeys.product(id),
    queryFn: () => adminApi.getProduct(id).then((d) => d.product),
    // Show the copy from the list straight away while checking the server for the latest.
    initialData: () => cachedProducts(qc).find((p) => p.id === id),
    initialDataUpdatedAt: () => qc.getQueryState(adminKeys.productLists)?.dataUpdatedAt,
    retry: (count, error) => error.status !== 404 && count < 2,
  });
}

// Puts a changed product into every cached page showing it at once, then reloads the lists
// (it may now belong on another page or filter) and the category counts.
function useRememberProduct() {
  const qc = useQueryClient();
  return useCallback(
    (product) => {
      qc.setQueryData(adminKeys.product(product.id), product);
      qc.setQueriesData({ queryKey: adminKeys.productLists }, (data) =>
        data && { ...data, products: data.products.map((p) => (p.id === product.id ? product : p)) }
      );
      qc.invalidateQueries({ queryKey: adminKeys.productLists });
      qc.invalidateQueries({ queryKey: adminKeys.categories });
    },
    [qc]
  );
}

export function useCreateProduct() {
  const remember = useRememberProduct();
  return useMutation({ mutationFn: adminApi.createProduct, onSuccess: ({ product }) => remember(product) });
}

export function useUpdateProduct() {
  const remember = useRememberProduct();
  return useMutation({ mutationFn: adminApi.updateProduct, onSuccess: ({ product }) => remember(product) });
}

// Show/hide flips in the list at once and flips back if the server refuses.
export function useSetProductVisibility() {
  const qc = useQueryClient();
  const remember = useRememberProduct();
  return useMutation({
    mutationFn: adminApi.setProductVisibility,
    onMutate: async ({ id, isActive }) => {
      await qc.cancelQueries({ queryKey: adminKeys.productLists });
      const previous = qc.getQueriesData({ queryKey: adminKeys.productLists });
      qc.setQueriesData({ queryKey: adminKeys.productLists }, (data) =>
        data && { ...data, products: data.products.map((p) => (p.id === id ? { ...p, isActive } : p)) }
      );
      return { previous };
    },
    onError: (_error, _vars, context) => context?.previous.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSuccess: ({ product }) => remember(product),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteProduct,
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: adminKeys.product(id), exact: true });
      qc.invalidateQueries({ queryKey: adminKeys.productLists });
      qc.invalidateQueries({ queryKey: adminKeys.categories });
    },
  });
}

export const useUploadImages = () => useMutation({ mutationFn: (files) => adminApi.uploadImages(files) });
// One category photo → its URL.
export const useUploadCategoryPhoto = () =>
  useMutation({ mutationFn: (file) => adminApi.uploadImages([file], { purpose: "category" }).then((d) => d.files[0].url) });
export const useUploadVideo = () => useMutation({ mutationFn: adminApi.uploadVideo });
export const useDeleteUpload = () => useMutation({ mutationFn: adminApi.deleteUpload });
