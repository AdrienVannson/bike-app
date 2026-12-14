import { z } from "zod";

/** A date sent as an ISO 8601 string, in UTC (e.g. "2026-10-04T06:30:00Z"). */
const isoDatetime = z.codec(z.iso.datetime(), z.date(), {
  decode: (s) => new Date(s),
  encode: (d) => d.toISOString(),
});

/** Where a ride was imported from. */
export const rideSourceSchema = z.enum(["garmin", "strava"]);
export type RideSource = z.infer<typeof rideSourceSchema>;

/** GET /rides/:id response. */
export const rideSchema = z.object({
  id: z.int(),
  userId: z.int(),
  source: rideSourceSchema,
  name: z.string(),
  startTime: isoDatetime,
  endTime: isoDatetime,
  /** Seconds spent moving, at most endTime - startTime. */
  movingTime: z.number().nonnegative(),
  /** Meters. */
  distance: z.number().nonnegative(),
  /** Meters. Null if unknown (e.g. no altitude data). */
  elevationGain: z.number().nonnegative().nullable(),
  /** Whether the ride has a track. */
  hasTrack: z.boolean(),
});
export type Ride = z.infer<typeof rideSchema>;

/**
 * GET /rides/:id/track response: a GeoJSON MultiLineString, one line per
 * uninterrupted segment (a pause is the gap between two lines).
 */
export const rideTrackSchema = z.object({
  type: z.literal("MultiLineString"),
  /**
   * [longitude, latitude] points. At least one line, and at least two points
   * per line (as enforced by the database).
   */
  coordinates: z.array(z.array(z.tuple([z.number(), z.number()])).min(2)).min(1),
});
export type RideTrack = z.infer<typeof rideTrackSchema>;
