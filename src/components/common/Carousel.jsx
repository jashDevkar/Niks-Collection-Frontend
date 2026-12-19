import { Children, useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { ChevronLeft, ChevronRight } from "lucide-react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// A sliding row of cards (Embla Carousel): arrows, one dot per slide, and autoplay.
// Autoplay pauses while the pointer is over it or a slide has keyboard focus,
// and is off for people who ask their system for reduced motion.
//
//   <Carousel label="Collections" slideClassName="basis-[80%] lg:basis-1/4">{cards}</Carousel>
//
// slideClassName sets each slide's width with Tailwind basis-* classes.
// arrowTop positions the arrows vertically (default: middle of the slide).
export default function Carousel({ label, children, slideClassName = "basis-full", delay = 3500, arrowTop = "50%" }) {
  // Plugins are created once; Embla re-initialises if this array changes.
  const [plugins] = useState(() =>
    prefersReducedMotion() ? [] : [Autoplay({ delay, stopOnInteraction: false, stopOnMouseEnter: true })]
  );
  const [viewportRef, embla] = useEmblaCarousel({ loop: true, align: "start" }, plugins);
  const [selected, setSelected] = useState(0);
  const [snapCount, setSnapCount] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setSnapCount(embla.scrollSnapList().length);
      setSelected(embla.selectedScrollSnap());
    };
    sync();
    embla.on("select", sync).on("reInit", sync);
    return () => {
      embla.off("select", sync).off("reInit", sync);
    };
  }, [embla]);

  // Any manual move restarts the autoplay timer, so the slide you picked stays put for a full interval.
  const go = useCallback(
    (move) => {
      if (!embla) return;
      move(embla);
      embla.plugins().autoplay?.reset();
    },
    [embla]
  );

  const slides = Children.toArray(children);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="relative">
      {/* Viewport: clips horizontally only, so the page keeps scrolling up and down normally (touch-pan-y). */}
      <div ref={viewportRef} className="overflow-hidden">
        <ul className="-ml-4 flex touch-pan-y sm:-ml-6">
          {slides.map((slide, i) => (
            <li
              key={slide.key ?? i}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className={`min-w-0 shrink-0 grow-0 pl-4 sm:pl-6 ${slideClassName}`}
            >
              {slide}
            </li>
          ))}
        </ul>
      </div>

      {snapCount > 1 && (
        <>
          <button
            type="button"
            onClick={() => go((e) => e.scrollPrev())}
            aria-label="Previous slide"
            style={{ top: arrowTop }}
            className="carousel-arrow left-2 sm:-left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => go((e) => e.scrollNext())}
            aria-label="Next slide"
            style={{ top: arrowTop }}
            className="carousel-arrow right-2 sm:-right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="mt-7 flex justify-center gap-2">
            {Array.from({ length: snapCount }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go((e) => e.scrollTo(i))}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === selected ? "true" : undefined}
                className="group grid h-6 place-items-center px-0.5"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === selected ? "w-6 bg-brand" : "w-2 bg-ink-soft/30 group-hover:bg-ink-soft/60"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
