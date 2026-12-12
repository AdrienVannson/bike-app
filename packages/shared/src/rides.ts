import { z } from "zod";

/** GET /rides/:id response. */
export const rideSchema = z.object({
  id: z.int(),
  userId: z.int(),
  /** Meters. */
  distance: z.number().nonnegative(),
});
export type Ride = z.infer<typeof rideSchema>;

/**
 * GET /rides/:id/track response: a GeoJSON MultiLineString, one line per
 * uninterrupted segment (a pause is the gap between two lines).
 */
export const rideTrackSchema = z.object({
  type: z.literal("MultiLineString"),
  /** [longitude, latitude] points. */
  coordinates: z.array(z.array(z.tuple([z.number(), z.number()]))),
});
export type RideTrack = z.infer<typeof rideTrackSchema>;
