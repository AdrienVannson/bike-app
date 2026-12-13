import { QueryClient } from "@tanstack/react-query";
import { HttpError, NetworkError } from "@/lib/api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Retry only what may succeed later: network errors and 5xx
      retry: (failureCount, error) =>
        failureCount < 3 &&
        (error instanceof NetworkError ||
          (error instanceof HttpError && error.status >= 500 && error.status < 600)),
    },
  },
});
