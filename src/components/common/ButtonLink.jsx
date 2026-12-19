import { Link } from "react-router";
import { whatsappLink } from "@/data/site";

const VARIANTS = {
  primary: "btn btn-primary",
  light: "btn btn-light",
  outline: "btn btn-outline",
  quiet: "btn btn-quiet",
  hero: "btn btn-hero",
  "hero-outline": "btn btn-outline text-hero-ink",
};

// A call to action from data: { label, href } for a page, or { label, whatsapp: "message" } for WhatsApp.
export default function ButtonLink({ label, href, whatsapp, variant = "primary", className = "" }) {
  const cls = `${VARIANTS[variant] ?? VARIANTS.primary} ${className}`;
  if (whatsapp) {
    return (
      <a href={whatsappLink(whatsapp)} target="_blank" rel="noreferrer" className={cls}>
        {label}
      </a>
    );
  }
  return (
    <Link to={href} className={cls}>
      {label}
    </Link>
  );
}
