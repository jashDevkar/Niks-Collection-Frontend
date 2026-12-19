import { QueryClient } from "@tanstack/react-query";

// Retry only when it might help: the server was unreachable or had a hiccup (5xx).
// A 4xx (wrong password, validation) will fail the same way again.
const worthRetrying = (count, error) => count < 2 && (error?.status === 0 || error?.status >= 500);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: worthRetrying, refetchOnWindowFocus: false, staleTime: 30_000 },
    mutations: { retry: false },
  },
});
