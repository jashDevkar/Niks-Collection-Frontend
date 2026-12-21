import { Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");
  return (
    <div className="container-x max-w-xl py-28">
      <h1 className="text-[clamp(2rem,3.8vw,3rem)]">We couldn&apos;t find that page.</h1>
      <p className="mt-4 text-ink-soft">The link may be old, or the piece may no longer be available.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/shop" className="btn btn-primary">
          Browse the shop
        </Link>
        <Link to="/" className="btn btn-quiet">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
