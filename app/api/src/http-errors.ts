// Helpers to build HTTP errors.

import type { ApiError } from "@bike/shared";
import { HTTPException } from "hono/http-exception";

/** A 503 asking the client to retry after `seconds`. */
export function retryLater(message: string, seconds: number, cause?: unknown): HTTPException {
  return new HTTPException(503, {
    res: Response.json({ message } satisfies ApiError, {
      headers: { "retry-after": String(seconds) },
    }),
    cause,
  });
}

/** A 404 with `message`, to throw from a handler or one of its helpers. */
export function notFound(message: string): HTTPException {
  return new HTTPException(404, { res: Response.json({ message } satisfies ApiError) });
}
