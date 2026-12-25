import { useSearchParams } from "react-router";

import { useShopCategories } from "@/api/shop.js";
import ShopView from "@/components/shop/ShopView.jsx";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function Shop() {
  const [params] = useSearchParams();
  const get = (key) => params.get(key) || undefined;
  const category = get("category");
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  const { data: collections } = useShopCategories();
  useDocumentTitle(collections?.find((c) => c.slug === category)?.name ?? "Shop");

  return (
    <ShopView
      category={category}
      q={get("q")}
      saved={params.get("saved") === "1"}
      sort={get("sort")}
      price={get("price")}
      page={page}
    />
  );
}
