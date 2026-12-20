import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// A password field with an eye button to show or hide what's typed.
// Takes the same props as <input>; className styles the input itself.
export default function PasswordInput({ className = "", ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${className} pr-11`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-gray-500 transition-colors hover:text-gray-800 focus-visible:text-gray-800 focus-visible:outline-none"
      >
        {visible ? <EyeOff className="h-[1.1rem] w-[1.1rem]" /> : <Eye className="h-[1.1rem] w-[1.1rem]" />}
      </button>
    </div>
  );
}
