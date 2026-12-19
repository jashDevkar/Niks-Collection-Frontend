// Admin panel: login, session, categories, products, photo uploads.
import { useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { url } from "@/constants.js";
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
  categories: ["admin", "categories"],
};

async function adminRequest(path, options = {}) {
  const token = adminToken.get();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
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
  listCategories: () => adminRequest("/admin/categories"),
  createCategory: (category) => adminRequest("/admin/categories", { method: "POST", body: category }),
  createProduct: (product) => adminRequest("/admin/products", { method: "POST", body: product }),
  uploadImages: (files) => {
    const form = new FormData();
    files.forEach((f) => form.append("images", f));
    return adminRequest("/admin/uploads", { method: "POST", form });
  },
  deleteUpload: (path) =>
    adminRequest(`/admin/uploads/${encodeURIComponent(path.split("/").pop())}`, { method: "DELETE" }),
};

// Full URL for a stored image path such as /uploads/tmp/abc.jpg
export const assetUrl = (path) => `${url}${path}`;

const byName = (a, b) => a.name.localeCompare(b.name);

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

export const useCategories = () =>
  useQuery({
    queryKey: adminKeys.categories,
    queryFn: () => adminApi.listCategories().then((d) => d.categories),
  });

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createCategory,
    // Add it to the cached list straight away; no need to reload.
    onSuccess: ({ category }) => qc.setQueryData(adminKeys.categories, (list = []) => [...list, category].sort(byName)),
  });
}

export const useCreateProduct = () => useMutation({ mutationFn: adminApi.createProduct });
export const useUploadImages = () => useMutation({ mutationFn: adminApi.uploadImages });
export const useDeleteUpload = () => useMutation({ mutationFn: adminApi.deleteUpload });
