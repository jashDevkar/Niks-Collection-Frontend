import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { assetUrl, useDeleteUpload, useUploadImages } from "@/api/admin.js";
import { notify } from "@/lib/toast.js";

const MAX = 6;
const ACCEPT = "image/jpeg,image/png,image/webp";

// Uploads photos to the server as soon as they're picked and reports the stored paths.
// For now the server keeps them in a temp folder; switching to cloud storage won't change this component.
export default function ImageUploader({ value, onChange, error }) {
  const input = useRef(null);
  // Hint under the picker for files it can't take (wrong type, too many). Upload failures are toasts.
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const upload = useUploadImages();
  const deleteUpload = useDeleteUpload();
  const uploading = upload.isPending ? upload.variables.length : 0;

  const add = (fileList) => {
    if (upload.isPending) return;
    setMessage("");
    const files = Array.from(fileList).filter((f) => ACCEPT.includes(f.type));
    if (!files.length) {
      setMessage("Use JPG, PNG or WebP photos.");
      return;
    }
    const room = MAX - value.length;
    if (room <= 0) {
      setMessage(`You can add up to ${MAX} photos.`);
      return;
    }
    const batch = files.slice(0, room);
    if (files.length > room) setMessage(`Only the first ${room} were added. Products can have up to ${MAX} photos.`);

    upload.mutate(batch, {
      onSuccess: ({ files: saved }) => onChange([...value, ...saved.map((f) => f.path)]),
      onError: notify.error,
      onSettled: () => {
        if (input.current) input.current.value = "";
      },
    });
  };

  const remove = (path) => {
    onChange(value.filter((p) => p !== path));
    deleteUpload.mutate(path); // best effort: an orphaned temp file is harmless, so no message on failure
  };

  const full = value.length >= MAX;

  return (
    <div>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((path, i) => (
          <li key={path} className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-surface">
            <img src={assetUrl(path)} alt={`Product photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/95 px-2 py-0.5 text-[0.7rem] font-semibold text-ink">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => remove(path)}
              aria-label={`Remove photo ${i + 1}`}
              className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-ink shadow hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
        {Array.from({ length: uploading }).map((_, i) => (
          <li key={`up-${i}`} className="aspect-square animate-pulse rounded-lg bg-brand-soft" aria-label="Uploading photo" />
        ))}
        {!full && !uploading && (
          <li className={value.length ? "" : "col-span-full"}>
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                add(e.dataTransfer.files);
              }}
              aria-describedby="photos-hint"
              className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed text-sm transition-colors ${
                value.length ? "aspect-square" : "py-9"
              } ${dragging ? "border-brand bg-brand-soft" : error ? "border-red-600" : "border-line hover:border-brand hover:bg-white"}`}
            >
              <ImagePlus className="h-6 w-6 text-brand" />
              <span className="font-medium text-ink">{value.length ? "Add more" : "Add photos"}</span>
              {!value.length && <span className="text-ink-soft">or drop them here</span>}
            </button>
          </li>
        )}
      </ul>
      <input ref={input} type="file" accept={ACCEPT} multiple hidden onChange={(e) => add(e.target.files)} />
      <p id="photos-hint" className={`mt-2 text-sm ${message || error ? "text-red-700" : "text-ink-soft"}`} role={message ? "alert" : undefined}>
        {message || error || `Up to ${MAX} photos, 5 MB each. The first one is the cover.`}
      </p>
    </div>
  );
}
