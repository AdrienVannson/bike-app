// Renders a ride's track on a map background, using Amazon Location Service
// static maps.
//
// Static maps are not available in every region, so the client targets
// MAP_REGION rather than the Lambda's own region.

import { GeoMapsClient, GetStaticMapCommand } from "@aws-sdk/client-geo-maps";

const client = new GeoMapsClient({ region: process.env.MAP_REGION });

export type MultiLineString = {
  type: "MultiLineString";
  // One line per uninterrupted segment; a pause is the gap between two lines.
  coordinates: [longitude: number, latitude: number][][];
};

export type MapImage = {
  body: Uint8Array<ArrayBuffer>;
  contentType: string;
};

const WIDTH = 700;
const HEIGHT = 350;

// GetStaticMap rejects `geojson-overlay` values longer than this.
const MAX_OVERLAY_LENGTH = 4200;

/** Renders `track` as lines on a minimal light map. */
export async function renderTrackMap(track: MultiLineString): Promise<MapImage> {
  const { Blob, ContentType } = await client.send(
    new GetStaticMapCommand({
      FileName: "map@2x", // high-DPI rendering
      Width: WIDTH,
      Height: HEIGHT,
      Padding: 40,
      Style: "Standard",
      ColorScheme: "Light",
      PointsOfInterests: "Disabled",
      CropLabels: true,
      GeoJsonOverlay: fitOverlay(track),
    }),
  );
  if (!Blob || !ContentType) {
    throw new Error("GetStaticMap returned no image");
  }
  return { body: new Uint8Array(Blob), contentType: ContentType };
}

// Builds the GeoJSON overlay, thinning every line until it fits the overlay
// length limit.
function fitOverlay(track: MultiLineString): string {
  // 5 decimals is ~1 m, far below one pixel at the zoom levels of a ride.
  let lines = track.coordinates.map((line) =>
    line.map(([lon, lat]) => [round5(lon), round5(lat)] as [number, number]),
  );

  // Each line keeps at least its endpoints, so with many pauses (~100) even
  // those may not fit. Draw the track as a single line then.
  const endpointsOnly = toOverlay(lines.map((line) => keepEvery(line, line.length)));
  if (endpointsOnly.length > MAX_OVERLAY_LENGTH) {
    lines = [lines.flat()];
  }

  const longest = Math.max(...lines.map((line) => line.length));
  for (let step = 1; ; step *= 2) {
    const overlay = toOverlay(lines.map((line) => keepEvery(line, step)));
    if (overlay.length <= MAX_OVERLAY_LENGTH || step >= longest) {
      return overlay;
    }
  }
}

// A single MultiLineString feature: GetStaticMap draws each line without
// connecting it to the next, so pauses show as gaps on the map. (Not in the
// docs' list of supported geometries, but it works.)
function toOverlay(lines: [number, number][][]): string {
  return JSON.stringify({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "MultiLineString", coordinates: lines },
        properties: {
          color: "#e4572e",
          width: 4,
          "outline-color": "#ffffff",
          "outline-width": 1,
        },
      },
    ],
  });
}

/** Every `step`-th point, always keeping the first and last ones. */
function keepEvery<T>(points: T[], step: number): T[] {
  if (step === 1) return points;
  const kept = points.filter((_, i) => i % step === 0);
  const last = points.at(-1);
  if (last !== undefined && kept.at(-1) !== last) kept.push(last);
  return kept;
}

function round5(x: number): number {
  return Math.round(x * 1e5) / 1e5;
}
