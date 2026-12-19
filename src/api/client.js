import { url } from "@/constants.js";

// Every failed request throws one of these. `status` is 0 when the server couldn't be reached.
// `data` is the server's JSON body (e.g. { message, problems, user }).
export class ApiError extends Error {
  constructor(message, status, data = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
    this.problems = data.problems ?? {};
  }
}

// Low-level fetch wrapper. Components don't call this directly: they use the
// TanStack Query hooks in api/auth.js and api/admin.js.
export async function apiRequest(path, { method = "GET", body, form, headers = {} } = {}) {
  const init = { method, headers: { ...headers } };
  if (form) init.body = form;
  else if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${url}${path}`, init);
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  // Anything outside 200–299 is an error, including the login's 300 "verify your email" reply.
  if (!res.ok) throw new ApiError(data.message || "Something went wrong. Try again.", res.status, data);
  return data;
}
