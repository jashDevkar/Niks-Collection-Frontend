// Public shop data (no login): what customers see.
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "./client.js";

export const shopKeys = {
  categories: ["shop", "categories"],
};

export const shopApi = {
  // → { categories: [{ id, name, slug, description, image, hoverImage, productCount }], pagination }
  listCategories: ({ page = 1, limit = 100 } = {}, { signal } = {}) =>
    apiRequest(`/shop/categories?page=${page}&limit=${limit}`, { signal }),
};

// Collections for the home page tiles: every category with something in the shop (the largest page).
export const useShopCategories = () =>
  useQuery({
    queryKey: shopKeys.categories,
    queryFn: ({ signal }) => shopApi.listCategories({ limit: 100 }, { signal }).then((d) => d.categories),
    staleTime: 5 * 60_000,
  });
