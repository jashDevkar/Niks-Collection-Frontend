import { Hand } from "lucide-react";
import ButtonLink from "../common/ButtonLink.jsx";
import HeroMedallion from "./HeroMedallion.jsx";

// The thread is a quadratic curve in a 600 × 500 stage: P0 (0,10), P1 (300,210), P2 (600,30).
// x is linear in t, so a medallion at t hangs from x = 600t, y = curveY(t).
// Sizes are stage units rendered as container-query units, so the stage scales with its column.
const P0 = 10, P1 = 210, P2 = 30;
const curveY = (t) => (1 - t) ** 2 * P0 + 2 * t * (1 - t) * P1 + t ** 2 * P2;
const u = (n) => `${(n / 6).toFixed(3)}cqw`;

function Thread() {
  // Straight tangent extensions at both ends so the thread leaves the frame instead of stopping.
  const d = `M-150,${P0 - 100} L0,${P0} Q300,${P1} 600,${P2} L1500,${P2 - 540}`;
  return (
    <svg viewBox="0 0 600 500" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <path d={d} fill="none" style={{ stroke: "var(--thread-shadow)" }} strokeWidth="7" transform="translate(0 5)" />
      <path d={d} fill="none" style={{ stroke: "var(--gold)" }} strokeWidth="6" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#fff3df" strokeWidth="6" strokeDasharray="3 5" />
      <path d={d} fill="none" style={{ stroke: "var(--gold-light)" }} strokeWidth="1.2" strokeDasharray="1 7" strokeDashoffset="4" />
      {/* light running along the zari */}
      <path d={d} pathLength="1000" fill="none" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round" className="thread-glint" />
    </svg>
  );
}

export default function Hero({ headline, body, actions = [], note, medallions = [] }) {
  return (
    <section className="relative overflow-hidden bg-hero text-hero-ink">
      <div aria-hidden="true" className="hero-glow absolute inset-0" />
      <div className="container-x relative grid items-center gap-10 pb-12 pt-14 lg:grid-cols-[1fr_1.08fr] lg:gap-6 lg:pb-16 lg:pt-10">
        <div className="max-w-xl">
          <h1 className="hero-in text-[clamp(2.25rem,5.2vw,4.25rem)] leading-[1.04] text-hero-ink">{headline}</h1>
          <p className="hero-in mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-hero-muted" style={{ "--in-delay": "120ms" }}>
            {body}
          </p>
          <div className="hero-in mt-8 flex flex-wrap gap-3" style={{ "--in-delay": "220ms" }}>
            {actions.map((a) => (
              <ButtonLink key={a.label} {...a} />
            ))}
          </div>
          {note && (
            <p className="hero-in mt-10 flex items-center gap-2 text-[0.95rem] text-hero-muted" style={{ "--in-delay": "320ms" }}>
              <Hand className="h-4 w-4 text-hero-gold" strokeWidth={1.8} /> {note}
            </p>
          )}
        </div>

        <div
          className="thread-stage -mx-2 lg:mx-0 lg:-mr-10"
          role="img"
          aria-label={`Niks pieces hanging from a gold rakhi thread: ${medallions.map((m) => m.images[0].alt).join(", ")}`}
        >
          <Thread />
          {medallions.map((m, i) => (
            <HeroMedallion
              key={i}
              images={m.images}
              index={i}
              style={{ left: `${m.t * 100}%`, top: u(curveY(m.t) - 2) }}
              dropSize={u(m.drop)}
              faceSize={u(m.size)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
