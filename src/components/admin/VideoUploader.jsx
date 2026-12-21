import { useRef, useState } from "react";
import { Video, X } from "lucide-react";
import { useUploadVideo } from "@/api/admin.js";
import { videoUrl } from "@/lib/media.js";
import { notify } from "@/lib/toast.js";

export const MAX_VIDEO_SECONDS = 15;
const MAX_MB = 50; // keep in step with MAX_VIDEO_MB on the server
const ACCEPT = "video/mp4,video/quicktime,video/webm";

// Reads a video's length in the browser before uploading it.
// Resolves to seconds, Infinity when the file doesn't say (some WebM recordings),
// or null when this browser can't play the file at all.
function readDuration(file) {
  return new Promise((resolve) => {
    const video = document.createElement("video");
    const src = URL.createObjectURL(file);
    const done = (value) => {
      URL.revokeObjectURL(src);
      resolve(value);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () => done(video.duration);
    video.onerror = () => done(null);
    video.src = src;
  });
}

const formatSeconds = (s) => `${Math.round(s)} s`;

// One short product clip. Uploaded as soon as it's picked, like the photos (the server stores it
// on Cloudinary, which also makes an MP4 copy so it plays in every browser).
// Replacing or removing the clip calls onDiscard with the old one; the form decides when to delete it.
export default function VideoUploader({ value, onChange, onUploaded, onDiscard, error }) {
  const input = useRef(null);
  const [message, setMessage] = useState("");
  const [duration, setDuration] = useState(null);
  // Preview the original when this browser can play it; otherwise Cloudinary's MP4 copy.
  const [useCopy, setUseCopy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadVideo();
  const busy = checking || upload.isPending;

  const clearPicker = () => {
    if (input.current) input.current.value = "";
  };

  const add = async (fileList) => {
    if (busy) return;
    setMessage("");
    const file = fileList?.[0];
    if (!file) return;
    if (!ACCEPT.split(",").includes(file.type)) {
      clearPicker();
      return setMessage("Use an MP4, MOV or WebM video.");
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      clearPicker();
      return setMessage(`That video is ${Math.round(file.size / 1024 / 1024)} MB. Keep it under ${MAX_MB} MB.`);
    }

    setChecking(true);
    const seconds = await readDuration(file);
    setChecking(false);
    // seconds is null when this browser can't play the file (e.g. some iPhone clips in Chrome).
    // Upload it anyway: Cloudinary converts it, and the server checks the length.
    if (Number.isFinite(seconds) && seconds > MAX_VIDEO_SECONDS + 0.5) {
      clearPicker();
      return setMessage(`That video is ${formatSeconds(seconds)} long. Trim it to ${MAX_VIDEO_SECONDS} seconds or less.`);
    }

    upload.mutate(file, {
      onSuccess: ({ file: saved }) => {
        onUploaded?.([saved.url]);
        if (value) onDiscard?.(value); // replacing: the old clip goes
        setDuration(Number.isFinite(seconds) ? seconds : (saved.duration ?? null));
        setUseCopy(seconds === null);
        onChange(saved.url);
      },
      onError: notify.error,
      onSettled: clearPicker,
    });
  };

  const remove = () => {
    onDiscard?.(value);
    setDuration(null);
    onChange(null);
  };

  const hint = message || error || `One clip up to ${MAX_VIDEO_SECONDS} seconds. MP4, MOV or WebM, under ${MAX_MB} MB.`;

  return (
    <div>
      {value ? (
        <div className="relative inline-block overflow-hidden rounded-lg border border-line bg-ink">
          <video
            key={value}
            src={useCopy ? videoUrl(value) : value}
            onError={() => setUseCopy(true)}
            controls
            muted
            playsInline
            preload="metadata"
            className="block max-h-72 w-auto max-w-full"
          />
          {duration != null && (
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[0.7rem] font-semibold text-ink">
              {formatSeconds(duration)}
            </span>
          )}
          <button
            type="button"
            onClick={remove}
            aria-label="Remove video"
            className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-ink shadow hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : busy ? (
        <div className="flex animate-pulse flex-col items-center justify-center gap-1 rounded-lg bg-brand-soft py-9 text-sm" role="status">
          <span className="font-medium text-ink">{checking ? "Checking the video…" : "Uploading the video…"}</span>
          {upload.isPending && <span className="text-ink-soft">Large videos can take a minute.</span>}
        </div>
      ) : (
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
          aria-describedby="video-hint"
          className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed py-9 text-sm transition-colors ${
            dragging ? "border-brand bg-brand-soft" : error || message ? "border-red-600" : "border-line hover:border-brand hover:bg-white"
          }`}
        >
          <Video className="h-6 w-6 text-brand" />
          <span className="font-medium text-ink">Add a video</span>
          <span className="text-ink-soft">or drop it here</span>
        </button>
      )}
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => add(e.target.files)} />
      <p id="video-hint" className={`mt-2 text-sm ${message || error ? "text-red-700" : "text-ink-soft"}`} role={message ? "alert" : undefined}>
        {hint}
      </p>
    </div>
  );
}
