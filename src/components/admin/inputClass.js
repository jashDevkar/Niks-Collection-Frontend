// Shared input styling for admin forms. Red border and ring when the field has an error.
export const inputClass = (error) =>
  `w-full rounded-lg border bg-white px-3.5 text-[0.95rem] text-ink outline-none transition focus:ring-2 ${
    error ? "border-red-600 focus:ring-red-600/20" : "border-line focus:border-brand focus:ring-brand/20"
  }`;
