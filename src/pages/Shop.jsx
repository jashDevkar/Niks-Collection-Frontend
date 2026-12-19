import { useSearchParams } from "react-router";

import ShopView from "@/components/shop/ShopView.jsx";
import { getCategory } from "@/data/catalog";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function Shop() {
  const [params] = useSearchParams();
  const get = (key) => params.get(key) || undefined;
  const category = get("category");

  useDocumentTitle(getCategory(category)?.name ?? "Shop");

  return (
    <ShopView
      category={category}
      q={get("q")}
      saved={params.get("saved") === "1"}
      sort={get("sort")}
      price={get("price")}
    />
  );
}
