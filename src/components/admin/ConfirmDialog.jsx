import { useEffect, useRef } from "react";

// A small modal question ("Delete this product?"). Built on <dialog>, so focus stays inside
// while it's open and Escape cancels.
export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault(); // Escape: let the parent decide, so `open` stays the source of truth
        if (!busy) onCancel();
      }}
      onClick={(e) => e.target === ref.current && !busy && onCancel()} // click on the backdrop
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-0 text-ink shadow-[0_30px_60px_-20px_rgb(0_0_0/0.45)] backdrop:bg-ink/45"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="text-[1.25rem]">
          {title}
        </h2>
        <div className="mt-2 text-[0.95rem] text-ink-soft">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className="btn btn-quiet min-h-11 disabled:opacity-60">
            {cancelLabel}
          </button>
          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={busy}
              className={`btn min-h-11 text-white disabled:opacity-60 ${danger ? "bg-red-700 hover:bg-red-800" : "bg-brand hover:bg-brand-deep"}`}
            >
              {busy ? "Working…" : confirmLabel}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
