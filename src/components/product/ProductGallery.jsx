import { useState } from "react";

export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4 lg:sticky lg:top-28">
      {images.length > 1 && (
        <ul className="flex gap-3 sm:flex-col" aria-label="Product photos">
          {images.map((src, i) => (
            <li key={src}>
              <button
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={`block overflow-hidden rounded-lg ring-offset-2 transition ${
                  i === active ? "ring-2 ring-brand" : "opacity-70 hover:opacity-100"
                }`}
              >
                <img loading="lazy" decoding="async" src={src} alt="" width={96} height={120} className="h-[90px] w-[72px] object-cover sm:h-[110px] sm:w-[88px]" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex-1 overflow-hidden rounded-2xl bg-surface">
        <img
          key={images[active]}
          src={images[active]}
          alt={`${name}, photo ${active + 1}`}
          width={1000}
          height={1250}
          loading="eager"
          className="aspect-[4/5] w-full animate-[fade_.25s_ease-out] object-cover"
        />
      </div>
    </div>
  );
}
