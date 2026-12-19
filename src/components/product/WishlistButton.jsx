import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "@/store/shopSlice.js";

export default function WishlistButton({ slug, name, className = "", withLabel = false }) {
  const dispatch = useDispatch();
  const saved = useSelector((s) => s.shop.wishlist.includes(slug));

  return (
    <button
      type="button"
      onClick={() => dispatch(toggleWishlist(slug))}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${name} from saved` : `Save ${name}`}
      className={className}
    >
      <Heart
        className={`h-[1.15rem] w-[1.15rem] transition-transform duration-200 ${saved ? "scale-110 fill-brand text-brand" : ""}`}
      />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
