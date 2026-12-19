import { url } from "@/constants.js";

const KEY = "niks-admin-token";

export const adminToken = {
  get: () => localStorage.getItem(KEY),
  set: (t) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
};

export class ApiError extends Error {
  constructor(message, status, problems) {
    super(message);
    this.status = status;
    this.problems = problems ?? {};
  }
}

async function request(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const token = adminToken.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${url}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError("Can't reach the server. Check that it's running, then try again.", 0);
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && path !== "/admin/login") adminToken.clear();
    throw new ApiError(data.message || "Something went wrong. Try again.", res.status, data.problems);
  }
  return data;
}

export const adminApi = {
  login: (email, password) => request("/admin/login", { method: "POST", body: { email, password } }),
  me: () => request("/admin/me"),
  listCategories: () => request("/admin/categories"),
  createCategory: (category) => request("/admin/categories", { method: "POST", body: category }),
  createProduct: (product) => request("/admin/products", { method: "POST", body: product }),
  uploadImages: (files) => {
    const form = new FormData();
    files.forEach((f) => form.append("images", f));
    return request("/admin/uploads", { method: "POST", form });
  },
  deleteUpload: (path) => request(`/admin/uploads/${encodeURIComponent(path.split("/").pop())}`, { method: "DELETE" }),
};

// Full URL for a stored image path such as /uploads/tmp/abc.jpg
export const assetUrl = (path) => `${url}${path}`;
