import { useEffect, useRef } from "react";

import Section from "../common/Section.jsx";
import Reveal from "../common/Reveal.jsx";

// Truck size in px (the SVG's viewBox is drawn 1:1). Wheels: radius 5, bottoms at y = 30.
const TRUCK_W = 56;
const TRUCK_H = 30;
const WHEEL_R = 5;
const DEG_PER_PX = 360 / (2 * Math.PI * WHEEL_R); // wheel turn per pixel driven, so it rolls without skidding
const GAP = 10; // px between a step's bead and the parked truck
const FADE = 350;
const WAIT = 1500; // time parked at each step
const DRIVE = 1100; // time between steps
const REST = 700; // pause before the next lap

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Drives the truck along the thread, wheels on the line: it parks after each step (lighting up
// that step's bead), then drives off the end and starts over. The wheels turn by exactly the
// distance driven and stop while parked. Horizontal from 768px up; on phones the thread runs
// down the page, so the truck turns to face down and drives down it.
// Positions are measured from the real beads and thread, so it lines up at any width.
function useTruckRoute(listRef, truckRef) {
  useEffect(() => {
    const list = listRef.current;
    const truck = truckRef.current;
    if (!list || !truck) return;
    let animations = [];
    let frame = 0;
    let startTimer = 0;

    const build = () => {
      animations.forEach((a) => a.cancel());
      animations = [];
      const beads = [...list.querySelectorAll(".process-bead")];
      if (!beads.length) return;

      const horizontal = window.matchMedia("(min-width: 768px)").matches;
      const box = list.getBoundingClientRect();
      const span = (el) => {
        const b = el.getBoundingClientRect();
        return horizontal ? [b.left - box.left, b.right - box.left] : [b.top - box.top, b.bottom - box.top];
      };
      // Sit the wheels on the thread: on top of it when it runs across, beside it when it runs down.
      truck.dataset.axis = horizontal ? "x" : "y";
      const thread = list.querySelector(".process-thread").getBoundingClientRect();
      const cross = horizontal ? thread.top - box.top - TRUCK_H : thread.right - box.left;
      const at = (pos) => (horizontal ? `translate(${pos}px, ${cross}px)` : `translate(${cross}px, ${pos}px)`);
      const stops = beads.map((b) => span(b)[1] + GAP);
      const end = (horizontal ? box.width : box.height) - TRUCK_W;
      const wheels = [...truck.querySelectorAll(".truck-wheel")];
      const spin = (pos) => `rotate(${(pos - stops[0]) * DEG_PER_PX}deg)`;

      if (reducedMotion()) {
        // No movement: the truck waits at the last step.
        truck.style.transform = at(stops.at(-1));
        truck.style.opacity = "1";
        truck.dataset.parked = "true";
        return;
      }

      // Build one lap as a timeline in ms, then turn it into keyframe offsets.
      const frames = [];
      const beadWindows = [];
      let t = 0;
      frames.push({ t, pos: stops[0], opacity: 0 });
      t += FADE;
      stops.forEach((pos, i) => {
        if (i > 0) t += DRIVE;
        frames.push({ t, pos, opacity: 1, easing: "ease-in-out" });
        beadWindows.push([t, t + WAIT]);
        t += WAIT;
        frames.push({ t, pos, opacity: 1, easing: "ease-in" });
      });
      t += DRIVE;
      frames.push({ t: t - FADE, pos: end - (end - stops.at(-1)) * 0.25, opacity: 1 });
      frames.push({ t, pos: end, opacity: 0 });
      t += REST;
      frames.push({ t, pos: end, opacity: 0 });
      const lap = t;

      animations.push(
        truck.animate(
          frames.map((f) => ({ offset: f.t / lap, transform: at(f.pos), opacity: f.opacity, easing: f.easing ?? "linear" })),
          { duration: lap, iterations: Infinity }
        )
      );
      // Same keyframe times and easing as the truck, so the wheels roll in step with it.
      wheels.forEach((wheel) =>
        animations.push(
          wheel.animate(
            frames.map((f) => ({ offset: f.t / lap, transform: spin(f.pos), easing: f.easing ?? "linear" })),
            { duration: lap, iterations: Infinity }
          )
        )
      );

      // Light up each bead while the truck is parked beside it.
      const css = getComputedStyle(list);
      const lit = { backgroundColor: css.getPropertyValue("--brand").trim(), color: "#fff" };
      const unlit = { backgroundColor: "#fff", color: css.getPropertyValue("--brand").trim() };
      beads.forEach((bead, i) => {
        const [from, to] = beadWindows[i];
        animations.push(
          bead.animate(
            [
              { offset: 0, ...unlit },
              { offset: Math.max(0, from - 150) / lap, ...unlit },
              { offset: from / lap, ...lit },
              { offset: to / lap, ...lit },
              { offset: Math.min(lap, to + 250) / lap, ...unlit },
              { offset: 1, ...unlit },
            ],
            { duration: lap, iterations: Infinity }
          )
        );
      });
    };

    const rebuild = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(build);
    };

    // Start once the thread has drawn in (Reveal sets data-shown), then follow size changes.
    const startWhenShown = () => {
      if (list.dataset.shown !== "true") return;
      mutation.disconnect();
      startTimer = setTimeout(() => {
        build();
        resize.observe(list);
      }, 1700);
    };
    const resize = new ResizeObserver(rebuild);
    const mutation = new MutationObserver(startWhenShown);
    mutation.observe(list, { attributes: true, attributeFilter: ["data-shown"] });
    startWhenShown();

    return () => {
      mutation.disconnect();
      resize.disconnect();
      clearTimeout(startTimer);
      cancelAnimationFrame(frame);
      animations.forEach((a) => a.cancel());
    };
  }, [listRef, truckRef]);
}

// Side view of a small delivery van, facing right. 56 × 30, wheels resting on the bottom edge.
function DeliveryTruck() {
  const wheel = (cx) => (
    <g className="truck-wheel" key={cx}>
      <circle cx={cx} cy={25} r={WHEEL_R} fill="var(--ink)" />
      <circle cx={cx} cy={25} r={2.6} fill="#f4f4f2" />
      {/* spokes, so the turning is visible */}
      <path d={`M${cx - 2.6} 25h5.2M${cx} ${25 - 2.6}v5.2`} stroke="var(--ink)" strokeWidth={0.9} />
      <circle cx={cx} cy={25} r={0.9} fill="var(--ink)" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${TRUCK_W} ${TRUCK_H}`} width={TRUCK_W} height={TRUCK_H} className="block overflow-visible">
      <g className="truck-body">
        {/* cargo box with a gold thread stripe */}
        <rect x={1} y={2} width={33} height={19} rx={2.5} fill="var(--brand)" />
        <path d="M5 14.5h25" stroke="var(--gold)" strokeWidth={1.4} strokeDasharray="2.4 1.6" strokeLinecap="round" />
        {/* cab */}
        <path d="M35 7.5h9.6c1 0 1.9.5 2.4 1.3l4.6 6.6c.3.5.4 1 .4 1.5V21H35z" fill="var(--brand-deep)" />
        <path d="M37.5 9.8h6.6c.5 0 .9.2 1.2.6l3.2 4.6h-11z" fill="var(--brand-soft)" />
        {/* headlight and bumper */}
        <rect x={50.6} y={16.6} width={2.4} height={1.8} rx={0.6} fill="var(--gold-light)" />
        <rect x={34} y={20} width={20} height={2.2} rx={1} fill="var(--ink)" />
        <rect x={0.5} y={20} width={8} height={2.2} rx={1} fill="var(--ink)" />
      </g>
      {wheel(12)}
      {wheel(43)}
    </svg>
  );
}

// Numbered steps strung on a thread that draws itself in when scrolled into view,
// with a delivery truck travelling along it.
export default function Process({ title, steps = [], tone }) {
  const listRef = useRef(null);
  const truckRef = useRef(null);
  useTruckRoute(listRef, truckRef);

  return (
    <Section tone={tone} labelledBy="process-heading">
      <div className="container-x">
        <Reveal>
          <h2 id="process-heading" className="max-w-xl text-[clamp(2.2rem,4vw,3.25rem)]">
            {title}
          </h2>
        </Reveal>
        <Reveal ref={listRef} as="ol" className="process relative mt-9 grid gap-10 md:grid-cols-3 md:gap-8" style={{ "--n": steps.length }}>
          <span aria-hidden="true" className="process-thread" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-5 md:block" style={{ "--i": i }}>
              <span className="process-bead relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white font-display text-xl text-brand ring-2 ring-gold">
                {i + 1}
              </span>
              <div className="process-text md:mt-6 md:pr-6">
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-2 max-w-xs text-ink-soft">{s.text}</p>
              </div>
            </li>
          ))}
          <span ref={truckRef} aria-hidden="true" className="process-truck">
            <DeliveryTruck />
          </span>
        </Reveal>
      </div>
    </Section>
  );
}
