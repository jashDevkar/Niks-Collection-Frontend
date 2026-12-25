import { useState } from "react";
import { Play } from "lucide-react";
import { imageUrl, videoUrl } from "@/lib/media.js";

// Photos, and the product's short video (if it has one) as the last item.
export default function ProductGallery({ images, video, name }) {
  const items = [...images.map((src) => ({ kind: "image", src })), ...(video ? [{ kind: "video", src: video }] : [])];
  const [active, setActive] = useState(0);
  const current = items[Math.min(active, items.length - 1)];

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-4 lg:sticky lg:top-28">
      {items.length > 1 && (
        <ul className="flex gap-3 sm:flex-col" aria-label="Product photos">
          {items.map((item, i) => (
            <li key={item.src}>
              <button
                onClick={() => setActive(i)}
                aria-label={item.kind === "video" ? "Play the video" : `Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={`relative block overflow-hidden rounded-lg ring-offset-2 transition ${
                  i === active ? "ring-2 ring-brand" : "opacity-70 hover:opacity-100"
                }`}
              >
                {item.kind === "video" ? (
                  <span className="grid h-[90px] w-[72px] place-items-center bg-ink text-white sm:h-[110px] sm:w-[88px]">
                    <Play className="h-6 w-6 fill-white" aria-hidden="true" />
                  </span>
                ) : (
                  <img
                    loading="lazy"
                    decoding="async"
                    src={imageUrl(item.src, { width: 176, height: 220 })}
                    alt=""
                    width={96}
                    height={120}
                    className="h-[90px] w-[72px] object-cover sm:h-[110px] sm:w-[88px]"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex-1 overflow-hidden rounded-2xl bg-surface">
        {!current ? (
          <div aria-hidden="true" className="aspect-[4/5] w-full bg-gradient-to-br from-brand-soft via-surface to-brand/30" />
        ) : current.kind === "video" ? (
          <video
            key={current.src}
            src={videoUrl(current.src)}
            controls
            autoPlay
            muted
            playsInline
            loop
            aria-label={`Video of ${name}`}
            className="aspect-[4/5] w-full animate-[fade_.25s_ease-out] bg-ink object-contain"
          />
        ) : (
          <img
            key={current.src}
            src={imageUrl(current.src, { width: 1000, height: 1250 })}
            alt={`${name}, photo ${active + 1}`}
            width={1000}
            height={1250}
            loading="eager"
            className="aspect-[4/5] w-full animate-[fade_.25s_ease-out] object-cover"
          />
        )}
      </div>
    </div>
  );
}
