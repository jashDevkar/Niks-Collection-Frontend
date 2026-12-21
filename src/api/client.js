import { url } from "@/constants.js";

// The server answers every request with { status, error, data }:
//   success → { status: 200, error: null, data: { ... } }
//   failure → { status: 4xx/5xx, error: "message", data: null or details such as { problems } }
// apiRequest returns `data` on success and throws an ApiError on failure, so callers only ever see `data`.

// `status` is 0 when the server couldn't be reached. `data` holds any details the server sent with the
// error (e.g. { problems } for form fields, { user } for an unverified login).
export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data ?? {};
    this.problems = this.data.problems ?? {};
  }
}

// Low-level fetch wrapper. Components don't call this directly: they use the
// TanStack Query hooks in api/auth.js and api/admin.js.
export async function apiRequest(path, { method = "GET", body, form, headers = {}, signal } = {}) {
  const init = { method, headers: { ...headers }, signal };
  if (form) init.body = form;
  else if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${url}${path}`, init);
  } catch (error) {
    if (error?.name === "AbortError") throw error; // TanStack Query cancelled it; not a real failure
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  const reply = await res.json().catch(() => null);
  // Anything outside 200–299 is an error, including the login's 300 "verify your email" reply.
  if (!res.ok || reply?.error) {
    throw new ApiError(reply?.error || "Something went wrong. Try again.", reply?.status ?? res.status, reply?.data);
  }
  return reply?.data ?? null;
}
