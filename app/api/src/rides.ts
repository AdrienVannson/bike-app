import type { Ride, RideTrack } from "@bike/shared";
import type { Context } from "hono";
import { z } from "zod";
import { query } from "./db.ts";
import { notFound } from "./http-errors.ts";
import { renderTrackMap } from "./map.ts";

/** Path params of the /rides/:id routes. */
export const rideParamsSchema = z.object({
  id: z.string().regex(/^\d+$/).transform(Number).pipe(z.int()),
});

type RideContext<Path extends string> = Context<
  object,
  Path,
  {
    in: { param: z.input<typeof rideParamsSchema> };
    out: { param: z.output<typeof rideParamsSchema> };
  }
>;

type RideRow = {
  id: number;
  user_id: number;
  distance: number;
};

/** GET /rides/:id */
export async function getRide(c: RideContext<"/rides/:id">) {
  const { id } = c.req.valid("param");

  const [row] = await query<RideRow>(`SELECT id, user_id, distance FROM rides WHERE id = :id`, {
    id: { longValue: id },
  });
  if (!row) {
    throw notFound("Ride not found");
  }
  return c.json({
    id: row.id,
    userId: row.user_id,
    distance: row.distance,
  } satisfies Ride);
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
  if (row.track === null) {
    throw notFound("Ride has no track");
  }
  const track = JSON.parse(row.track) as RideTrack;
  if (track.coordinates.every((line) => line.length === 0)) {
    throw notFound("Ride has no track");
  }
  return track;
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
