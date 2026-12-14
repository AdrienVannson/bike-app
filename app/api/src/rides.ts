import { type RideSource, type RideTrack, rideSchema } from "@bike/shared";
import type { Context } from "hono";
import { z } from "zod";
import { query } from "./db.ts";
import { notFound } from "./http-errors.ts";
import { renderTrackMap } from "./map.ts";

export const rideParam = z.object({
  id: z.string().regex(/^\d+$/).transform(Number).pipe(z.int()),
});

type RideContext<Path extends string> = Context<
  object,
  Path,
  {
    in: { param: z.input<typeof rideParam> };
    out: { param: z.output<typeof rideParam> };
  }
>;

type RideRow = {
  id: number;
  user_id: number;
  source: RideSource;
  name: string;
  start_time: string;
  end_time: string;
  moving_time: number;
  distance: number;
  elevation_gain: number | null;
  has_track: boolean;
};

/** SQL formatting a timestamptz column as ISO 8601 in UTC, e.g. "2026-10-04T06:30:00Z". */
function isoUtc(column: string): string {
  return `to_char(${column} AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')`;
}

/** GET /rides/:id */
export async function getRide(c: RideContext<"/rides/:id">) {
  const { id } = c.req.valid("param");

  const [row] = await query<RideRow>(
    `SELECT
       id,
       user_id,
       source::text AS source,
       name,
       ${isoUtc("start_time")} AS start_time,
       ${isoUtc("end_time")} AS end_time,
       moving_time,
       distance,
       elevation_gain,
       simplified_track IS NOT NULL AS has_track
     FROM rides WHERE id = :id`,
    { id: { longValue: id } },
  );
  if (!row) {
    throw notFound("Ride not found");
  }
  return c.json(
    rideSchema.encode({
      id: row.id,
      userId: row.user_id,
      source: row.source,
      name: row.name,
      startTime: new Date(row.start_time),
      endTime: new Date(row.end_time),
      movingTime: row.moving_time,
      distance: row.distance,
      elevationGain: row.elevation_gain,
      hasTrack: row.has_track,
    }),
  );
}

type TrackRow = {
  track: string | null;
};

/**
 * The ride's track. Fails with a 404 if there is no such ride, or no track.
 *
 * TODO: use the real track, not the DB simplified one
 */
async function loadTrack(id: number): Promise<RideTrack> {
  const [row] = await query<TrackRow>(
    `SELECT ST_AsGeoJSON(simplified_track, 6) AS track FROM rides WHERE id = :id`,
    { id: { longValue: id } },
  );
  if (!row) {
    throw notFound("Ride not found");
  }
  // The database ensures that a track is either NULL or not empty.
  if (row.track === null) {
    throw notFound("Ride has no track");
  }
  return JSON.parse(row.track) as RideTrack;
}

/**
 * GET /rides/:id/track
 *
 * The ride's track, as a GeoJSON MultiLineString (one line per
 * uninterrupted segment).
 */
export async function getRideTrack(c: RideContext<"/rides/:id/track">) {
  const { id } = c.req.valid("param");

  return c.json(await loadTrack(id));
}

/**
 * GET /rides/:id/image
 *
 * The ride's track drawn on a map, as an image.
 *
 * TODO: render once and stored in S3 instead?
 */
export async function getRideImage(c: RideContext<"/rides/:id/image">) {
  const { id } = c.req.valid("param");

  const track = await loadTrack(id);
  const image = await renderTrackMap(track);
  return c.body(image.body, 200, {
    "content-type": image.contentType,
    // Each rendering is a paid GetStaticMap request: let clients cache it.
    // TODO: remove caching once images are stored in S3.
    "cache-control": "public, max-age=86400",
  });
}
