import { useState } from "react";

// UI only: wire to the server's mailing-list endpoint when it exists.
export default function NewsletterForm() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <p className="mt-8 rounded-lg border border-white/15 p-4 text-sm text-white/85" role="status">
        You&apos;re on the list. We&apos;ll email you when new pieces go up.
      </p>
    );
  }

  return (
    <form
      className="mt-8"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <label htmlFor="newsletter" className="text-sm font-medium">
        Hear about new collections first
      </label>
      <div className="mt-2 flex rounded-full bg-white/10 p-1 focus-within:ring-2 focus-within:ring-gold-light">
        <input
          id="newsletter"
          type="email"
          required
          placeholder="you@example.com"
          className="min-w-0 flex-1 bg-transparent px-4 text-[0.95rem] outline-none placeholder:text-white/45"
        />
        <button type="submit" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-gold-light">
          Subscribe
        </button>
      </div>
    </form>
  );
}
