// API base URL. Set VITE_API_URL in .env.local to point at a local server (see .env.example).
export const url = (import.meta.env.VITE_API_URL || "https://niks-collection-server.onrender.com").replace(/\/$/, "");
