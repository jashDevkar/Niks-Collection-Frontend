// Public shop data (no login): what customers see.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiRequest } from "./client.js";

export const SHOP_PAGE_SIZE = 20; // four rows of five on large screens

export const shopKeys = {
  categories: ["shop", "categories"],
  products: (filters) => ["shop", "products", filters],
  product: (id) => ["shop", "product", id],
  byIds: (ids) => ["shop", "by-ids", ids],
};

// Builds "?page=2&category=…" from the filters, leaving out empty ones.
function queryString(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

// A product id from the server: 24 hex characters. Anything else (e.g. an old saved sample slug) is dropped.
export const isProductId = (id) => typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);

export const shopApi = {
  // → { categories: [{ id, name, slug, description, image, hoverImage, productCount }], pagination }
  listCategories: ({ page = 1, limit = 100 } = {}, { signal } = {}) =>
    apiRequest(`/shop/categories${queryString({ page, limit })}`, { signal }),
  // filters: { page, limit, category (slug), q, price, sort, ids } → { products, pagination, category }
  listProducts: (filters, { signal } = {}) => apiRequest(`/shop/products${queryString(filters)}`, { signal }),
  // → { product, related }
  getProduct: (id, { signal } = {}) => apiRequest(`/shop/products/${id}`, { signal }),
};

// Collections with something in the shop (the largest page), for tiles, chips and menus.
export const useShopCategories = () =>
  useQuery({
    queryKey: shopKeys.categories,
    queryFn: ({ signal }) => shopApi.listCategories({ limit: 100 }, { signal }).then((d) => d.categories),
    staleTime: 5 * 60_000,
  });

// One page of products. The previous page stays on screen while the next loads.
export const useShopProducts = (filters, { enabled = true } = {}) =>
  useQuery({
    queryKey: shopKeys.products(filters),
    queryFn: ({ signal }) => shopApi.listProducts(filters, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });

// One product page: { product, related }. A missing or hidden product is a 404, not worth retrying.
export const useShopProduct = (id) =>
  useQuery({
    queryKey: shopKeys.product(id),
    queryFn: ({ signal }) => shopApi.getProduct(id, { signal }),
    enabled: isProductId(id),
    retry: (count, error) => error.status !== 404 && count < 2,
  });

// The products behind a list of ids (cart, saved pieces), in the order of the ids.
// Products no longer in the shop are simply missing from the result.
export const useProductsByIds = (ids) => {
  const wanted = ids.filter(isProductId).slice(0, 100);
  return useQuery({
    queryKey: shopKeys.byIds(wanted),
    queryFn: ({ signal }) =>
      shopApi.listProducts({ ids: wanted.join(","), limit: 100 }, { signal }).then(({ products }) => {
        const byId = new Map(products.map((p) => [p.id, p]));
        return wanted.map((id) => byId.get(id)).filter(Boolean);
      }),
    enabled: wanted.length > 0,
    placeholderData: keepPreviousData,
  });
};
