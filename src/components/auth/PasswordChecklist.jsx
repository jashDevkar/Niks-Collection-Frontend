import { Check, X } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/passwordRules.js";

// One line per rule. Grey before anything is typed, then green when met and red when not.
export function RuleLine({ state, children }) {
  const tone = state === "met" ? "text-emerald-700" : state === "unmet" ? "text-red-600" : "text-gray-500";
  return (
    <li className={`flex items-center gap-1.5 text-xs transition-colors duration-200 ${tone}`}>
      {state === "met" ? (
        <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
      ) : state === "unmet" ? (
        <X className="h-3.5 w-3.5 shrink-0" strokeWidth={3} aria-hidden="true" />
      ) : (
        <span className="mx-[3px] h-2 w-2 shrink-0 rounded-full bg-gray-300" aria-hidden="true" />
      )}
      <span>
        {children}
        {state !== "idle" && <span className="sr-only">{state === "met" ? " (done)" : " (not yet)"}</span>}
      </span>
    </li>
  );
}

export default function PasswordChecklist({ password, id }) {
  return (
    <ul id={id} className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => (
        <RuleLine key={rule.id} state={!password ? "idle" : rule.test(password) ? "met" : "unmet"}>
          {rule.label}
        </RuleLine>
      ))}
    </ul>
  );
}
