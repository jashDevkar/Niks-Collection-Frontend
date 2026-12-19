import { useEffect, useRef, useState } from "react";

const CYCLE_MS = 4800;

// One hanging medallion. Swings in on load, then sways gently forever,
// and cross-fades through its images. Each medallion is offset so they never change together.
export default function HeroMedallion({ images, index, style, dropSize, faceSize }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (ref.current) io.observe(ref.current);

    let interval;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        if (visible && !document.hidden) setActive((n) => (n + 1) % images.length);
      }, CYCLE_MS);
    }, 2600 + index * 1150);

    return () => {
      clearTimeout(start);
      clearInterval(interval);
      io.disconnect();
    };
  }, [images.length, index]);

  return (
    <div
      ref={ref}
      className="medallion"
      style={{
        ...style,
        "--swing-delay": `${[0.25, 0, 0.15, 0.35][index % 4]}s`,
        "--idle-duration": `${5.2 + index * 0.9}s`,
      }}
    >
      <span className="medallion-knot" />
      <span className="medallion-string" style={{ height: dropSize }} />
      <span className="medallion-face" style={{ width: faceSize }}>
        <span className="medallion-pearls block">
          <span className="relative block aspect-square overflow-hidden rounded-full">
            {images.map((img, i) => (
                            <img
                key={img.src}
                src={img.src}
                alt=""
                loading={i === 0 ? "eager" : "lazy"}
                className={`medallion-img ${i === active ? "is-active" : ""}`}
              />
            ))}
          </span>
        </span>
      </span>
    </div>
  );
}
