import { apiErrorSchema, type Ride, rideSchema } from "@bike/shared";
import { queryOptions } from "@tanstack/react-query";

// Same-origin: in dev, Vite forwards /api/* to the API (see vite.config.ts).
const API_URL = "/api";

/** A non-2xx response from the API. */
export class HttpError extends Error {
  readonly status: number;

  constructor(method: string, path: string, status: number, message?: string) {
    super(`${method} ${path} failed: ${status}${message ? ` (${message})` : ""}`);
    this.status = status;
  }
}

async function fetchJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${API_URL}${path}`, { signal });
  if (!response.ok) {
    const body = apiErrorSchema.safeParse(await response.json().catch(() => null));
    throw new HttpError("GET", path, response.status, body.data?.message);
  }
  return response.json();
}

async function fetchRide(id: number, signal: AbortSignal): Promise<Ride> {
  return rideSchema.parse(await fetchJson(`/rides/${id}`, signal));
}

export function rideQuery(id: number) {
  return queryOptions({
    queryKey: ["rides", id],
    queryFn: ({ signal }) => fetchRide(id, signal),
  });
}

/** URL of the ride's track drawn on a map (a 2:1 image). */
export function rideImageUrl(id: number): string {
  return `${API_URL}/rides/${id}/image`;
}
