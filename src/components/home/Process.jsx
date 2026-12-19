import Section from "../common/Section.jsx";
import Reveal from "../common/Reveal.jsx";

// Numbered steps strung on a thread that draws itself in when scrolled into view.
export default function Process({ title, steps = [], tone }) {
  return (
    <Section tone={tone} labelledBy="process-heading">
      <div className="container-x">
        <Reveal>
          <h2 id="process-heading" className="max-w-xl text-[clamp(2.2rem,4vw,3.25rem)]">
            {title}
          </h2>
        </Reveal>
        <Reveal as="ol" className="process relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8" style={{ "--n": steps.length }}>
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
        </Reveal>
      </div>
    </Section>
  );
}
