import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry network errors and 5xx (e.g. 503 while the database resumes),
      // but not 4xx: retrying a 404 won't help.
      retry: (failureCount, error) =>
        failureCount < 3 && !(error instanceof ApiError && error.status < 500),
    },
  },
});
