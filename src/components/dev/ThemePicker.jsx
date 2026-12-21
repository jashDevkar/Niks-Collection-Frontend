import { useEffect, useState } from "react";
import { Palette, X } from "lucide-react";
import { heroBackgrounds, themes } from "@/data/themes";

const KEY = "niks-theme-preview";
const BG_KEY = "niks-hero-bg-preview";
const SITE_BG = heroBackgrounds[0].id;
// The site's real theme, as set on <html> in index.html. Pinned on first load so a hot reload
// of this file doesn't mistake a previewed theme for the real one.
const root = document.documentElement;
root.dataset.siteTheme ??= root.dataset.theme;
const SITE_THEME = root.dataset.siteTheme;

// A theme picked in the preview is remembered only while the site's theme stays the same:
// when index.html gets a new default, old picks are forgotten so the new default shows.
function savedPick() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.site === SITE_THEME ? saved.theme : null;
  } catch {
    return null; // older format (a bare theme name): ignore it
  }
}

// Development only: preview the colour themes. To make one permanent,
// set data-theme on <html> in index.html (and its theme-color meta).
export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => savedPick() || SITE_THEME);
  const [heroBg, setHeroBg] = useState(() => {
    const saved = localStorage.getItem(BG_KEY);
    return heroBackgrounds.some((b) => b.id === saved) ? saved : SITE_BG;
  });

  useEffect(() => {
    if (heroBg === SITE_BG) {
      delete root.dataset.heroBg;
      localStorage.removeItem(BG_KEY);
    } else {
      root.dataset.heroBg = heroBg;
      localStorage.setItem(BG_KEY, heroBg);
    }
  }, [heroBg]);

  useEffect(() => {
    document.documentElement.dataset.theme = current;
    // Remember only an actual pick, never the default itself.
    if (current === SITE_THEME) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ theme: current, site: SITE_THEME }));
    const meta = document.querySelector('meta[name="theme-color"]');
    const hero = themes.find((t) => t.id === current)?.swatches[0];
    if (meta && hero) meta.setAttribute("content", hero);
  }, [current]);

  return (
    <div className="fixed bottom-4 left-4 z-[60] font-sans text-sm">
      {open ? (
        <div className="max-h-[calc(100dvh-2rem)] w-64 animate-[drop_.18s_ease-out] overflow-y-auto rounded-2xl border border-line bg-white p-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)]">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="font-semibold text-ink">Theme preview</p>
            <button onClick={() => setOpen(false)} aria-label="Close theme preview" className="rounded-full p-1 hover:bg-surface">
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="space-y-1">
            {themes.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => setCurrent(t.id)}
                  aria-pressed={current === t.id}
                  className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${
                    current === t.id ? "bg-surface ring-1 ring-ink/15" : "hover:bg-surface"
                  }`}
                >
                  <span className="flex -space-x-1.5">
                    {t.swatches.map((c, i) => (
                      <span key={i} className="h-5 w-5 rounded-full ring-2 ring-white" style={{ background: c }} />
                    ))}
                  </span>
                  <span>
                    <span className="block font-medium text-ink">{t.name}</span>
                    <span className="block text-xs text-ink-soft">{t.note}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mb-1 mt-3 px-1 font-semibold text-ink">Hero background</p>
          <ul className="space-y-0.5">
            {heroBackgrounds.map((b) => (
              <li key={b.id}>
                <button
                  onClick={() => setHeroBg(b.id)}
                  aria-pressed={heroBg === b.id}
                  className={`w-full rounded-xl px-2 py-1.5 text-left transition-colors ${
                    heroBg === b.id ? "bg-surface ring-1 ring-ink/15" : "hover:bg-surface"
                  }`}
                >
                  <span className="block font-medium text-ink">{b.name}</span>
                  <span className="block text-xs text-ink-soft">{b.note}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 px-1 text-xs leading-snug text-ink-soft">
            Dev only. Set <code>data-theme</code> in index.html to keep a theme.
          </p>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-medium text-white shadow-lg"
        >
          <Palette className="h-4 w-4" /> Theme
        </button>
      )}
    </div>
  );
}
