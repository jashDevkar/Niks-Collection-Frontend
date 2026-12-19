// A slow, endless ribbon of collection names under the hero. Pauses on hover.
export default function Ribbon({ items = [] }) {
  const row = (hidden) => (
    <ul className="ribbon-row flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={i} className="flex items-center whitespace-nowrap font-display text-[1.45rem] leading-none sm:text-[1.7rem]">
          {item}
          <span aria-hidden="true" className="mx-7 inline-block h-2 w-2 rotate-45 bg-gold-light sm:mx-9" />
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ribbon overflow-hidden border-y border-white/10 bg-ink py-5 text-white">
      <div className="ribbon-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
