import { useEffect, useState } from "react";
import { Palette, X } from "lucide-react";
import { themes } from "@/data/themes";

const KEY = "niks-theme-preview";

// Development only: preview the colour themes. To make one permanent,
// set data-theme on <html> in index.html (and its theme-color meta).
export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(() => localStorage.getItem(KEY) || document.documentElement.dataset.theme);

  useEffect(() => {
    document.documentElement.dataset.theme = current;
    localStorage.setItem(KEY, current);
    const meta = document.querySelector('meta[name="theme-color"]');
    const hero = themes.find((t) => t.id === current)?.swatches[0];
    if (meta && hero) meta.setAttribute("content", hero);
  }, [current]);

  return (
    <div className="fixed bottom-4 left-4 z-[60] font-sans text-sm">
      {open ? (
        <div className="w-64 animate-[drop_.18s_ease-out] rounded-2xl border border-line bg-white p-3 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.45)]">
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
          <p className="mt-2 px-1 text-xs leading-snug text-ink-soft">
            Dev only. Set <code>data-theme</code> in index.html to keep one.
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
