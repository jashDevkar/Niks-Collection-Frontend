import { Link } from "react-router";
import Reveal from "./Reveal.jsx";

export default function SectionHeading({ id, title, intro, action, className = "mb-7 lg:mb-8" }) {
  return (
    <Reveal className={`flex flex-wrap items-end justify-between gap-x-10 gap-y-4 ${className}`}>
      <div className="max-w-2xl">
        <h2 id={id} className="text-[clamp(2.2rem,4vw,3.25rem)]">
          {title}
        </h2>
        {intro && <p className="mt-3 opacity-75">{intro}</p>}
      </div>
      {action && (
        <Link to={action.href} className="link-underline shrink-0 font-medium">
          {action.label}
        </Link>
      )}
    </Reveal>
  );
}
