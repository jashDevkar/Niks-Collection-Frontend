import { useEffect, useState } from "react";
import { announcements } from "@/data/site";

const ROTATE_MS = 4500;

// Rotates through short messages. Pauses while hovered so it can be read.
export default function AnnouncementBar() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (announcements.length < 2 || paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % announcements.length), ROTATE_MS);
    return () => clearInterval(t);
  }, [paused]);

  if (!announcements.length) return null;

  return (
    <div
      className="overflow-hidden bg-ink px-4 py-2 text-center text-[0.8125rem] leading-snug text-white/85"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <p key={i} className="announce-in">
        {announcements[i]}
      </p>
    </div>
  );
}
