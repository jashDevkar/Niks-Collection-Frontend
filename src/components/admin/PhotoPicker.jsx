import { useRef, useState } from "react";
import { ImagePlus, RefreshCw, X } from "lucide-react";
import { useUploadCategoryPhoto } from "@/api/admin.js";
import { imageUrl } from "@/lib/media.js";
import { notify } from "@/lib/toast.js";

const ACCEPT = "image/jpeg,image/png,image/webp";

// One portrait photo (a category tile). Uploads as soon as it's picked and reports the URL.
// Replacing or removing calls onDiscard(oldUrl): the form decides whether to delete that file now
// (a fresh upload) or leave it until the category is saved (a photo it already had).
export default function PhotoPicker({ id, label, hint, value, onChange, onUploaded, onDiscard }) {
  const input = useRef(null);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadCategoryPhoto();

  const pick = (fileList) => {
    if (upload.isPending) return;
    const file = Array.from(fileList ?? []).find((f) => ACCEPT.includes(f.type));
    if (!file) return notify.error("Use a JPG, PNG or WebP photo.");
    upload.mutate(file, {
      onSuccess: (url) => {
        onUploaded?.(url);
        if (value) onDiscard?.(value);
        onChange(url);
      },
      onError: notify.error,
      onSettled: () => {
        if (input.current) input.current.value = "";
      },
    });
  };

  const remove = () => {
    onDiscard?.(value);
    onChange(null);
  };

  const dropProps = {
    onDragOver: (e) => {
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (e) => {
      e.preventDefault();
      setDragging(false);
      pick(e.dataTransfer.files);
    },
  };

  return (
    <div>
      <p id={`${id}-label`} className="text-sm font-medium text-ink">
        {label}
      </p>
      <div className="mt-1.5 aspect-[3/4] w-full max-w-[9rem]" {...dropProps}>
        {upload.isPending ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-brand-soft" role="status" aria-label={`Uploading ${label.toLowerCase()}`} />
        ) : value ? (
          <div className={`relative h-full w-full overflow-hidden rounded-lg border bg-surface ${dragging ? "border-brand ring-2 ring-brand/30" : "border-line"}`}>
            <img src={imageUrl(value, { width: 300, height: 400 })} alt={label} className="h-full w-full object-cover" />
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-1">
              <button
                type="button"
                onClick={() => input.current?.click()}
                aria-label={`Replace ${label.toLowerCase()}`}
                className="flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[0.7rem] font-semibold text-ink shadow hover:text-brand"
              >
                <RefreshCw className="h-3 w-3" aria-hidden="true" /> Replace
              </button>
              <button
                type="button"
                onClick={remove}
                aria-label={`Remove ${label.toLowerCase()}`}
                className="grid h-6 w-6 place-items-center rounded-full bg-white/95 text-ink shadow hover:text-red-700"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => input.current?.click()}
            aria-labelledby={`${id}-label`}
            aria-describedby={hint ? `${id}-hint` : undefined}
            className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-sm transition-colors ${
              dragging ? "border-brand bg-brand-soft" : "border-line hover:border-brand hover:bg-white"
            }`}
          >
            <ImagePlus className="h-5 w-5 text-brand" aria-hidden="true" />
            <span className="font-medium text-ink">Add photo</span>
          </button>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </p>
      )}
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => pick(e.target.files)} />
    </div>
  );
}
