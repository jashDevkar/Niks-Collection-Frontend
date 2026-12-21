import Section from "../common/Section.jsx";
import ButtonLink from "../common/ButtonLink.jsx";
import Reveal from "../common/Reveal.jsx";

// Text beside a three-photo collage. The photos drift slowly so the block never sits still.
export default function Feature({ tone = "feature", title, body, actions = [], images = [] }) {
  const [tall, ...rest] = images;
  const onDark = tone === "feature" || tone === "accent" || tone === "brand" || tone === "ink";

  return (
    <Section tone={tone} spacing="none" className="overflow-hidden" labelledBy="feature-heading">
      <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:py-16">
        <Reveal className="max-w-lg">
          <h2 id="feature-heading" className="text-[clamp(1.9rem,3.4vw,2.75rem)]">
            {title}
          </h2>
          <p className={`mt-5 text-[1.0625rem] ${onDark ? "text-white/80" : "text-ink-soft"}`}>{body}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {actions.map((a) => (
              <ButtonLink key={a.label} {...a} className={a.variant === "outline" && onDark ? "text-white" : ""} />
            ))}
          </div>
        </Reveal>

        <div className="grid grid-cols-[1.15fr_1fr] gap-4 sm:gap-5">
          {tall && (
            <Reveal className="row-span-2" delay={100}>
              <div className="drift h-full overflow-hidden rounded-2xl" style={{ "--drift-delay": "0s" }}>
                <img loading="lazy" decoding="async" src={tall.src} alt={tall.alt} width={700} height={930} className="kenburns h-full w-full object-cover" />
              </div>
            </Reveal>
          )}
          {rest.map((img, i) => (
            <Reveal key={img.src} delay={220 + i * 120}>
              <div className="drift overflow-hidden rounded-2xl" style={{ "--drift-delay": `${-2 - i * 2.5}s` }}>
                <img loading="lazy" decoding="async" src={img.src} alt={img.alt} width={600} height={750} className="aspect-[4/5] w-full object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  );
}
