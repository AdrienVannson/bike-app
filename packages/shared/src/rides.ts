import { z } from "zod";

/** GET /rides/:id response. */
export const rideSchema = z.object({
  id: z.int(),
  userId: z.int(),
  /** Meters. */
  distance: z.number().nonnegative(),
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
