import { Link } from "react-router";

// Text wordmark echoing the logo: bold "Niks", spaced "COLLECTION".
export default function Wordmark({ tone = "rani", className = "" }) {
  const main = tone === "light" ? "text-white" : "text-brand";
  const sub = tone === "light" ? "text-white/70" : "text-ink-soft";
  return (
    <Link to="/" aria-label="Niks Collection home" className={`inline-flex flex-col leading-none ${className}`}>
      <span className={`font-display text-[1.6rem] font-bold ${main}`}>Niks</span>
      <span className={`mt-0.5 text-[0.6rem] font-semibold tracking-[0.42em] ${sub}`}>COLLECTION</span>
    </Link>
  );
}
