// Page section with consistent spacing and a colour tone from the active theme (see src/index.css).
const TONES = {
  plain: "bg-white text-ink",
  surface: "bg-surface text-ink",
  accent: "bg-accent text-white",
  feature: "bg-feature text-white",
  brand: "bg-brand text-white",
  hero: "bg-hero text-hero-ink",
  ink: "bg-ink text-white",
};

export default function Section({ tone = "plain", divider = false, spacing = "default", labelledBy, className = "", children }) {
  const pad = spacing === "none" ? "" : spacing === "tight" ? "py-8 lg:py-10" : "py-12 lg:py-16";
  return (
    <section
      aria-labelledby={labelledBy}
      data-tone={tone}
      data-divider={divider || undefined}
      className={`${TONES[tone] ?? TONES.plain} ${divider ? "border-t border-line" : ""} ${pad} ${className}`}
    >
      {children}
    </section>
  );
}
