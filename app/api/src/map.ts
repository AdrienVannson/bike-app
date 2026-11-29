// Renders a ride's track on a map background, using Amazon Location Service
// static maps.
//
// Static maps are not available in every region, so the client targets
// MAP_REGION rather than the Lambda's own region.

import { GeoMapsClient, GetStaticMapCommand } from "@aws-sdk/client-geo-maps";

const client = new GeoMapsClient({ region: process.env.MAP_REGION });

export type LineString = {
  type: "LineString";
  coordinates: [longitude: number, latitude: number][];
};

export type MapImage = {
  body: Uint8Array<ArrayBuffer>;
  contentType: string;
};

const WIDTH = 700;
const HEIGHT = 350;

// GetStaticMap rejects `geojson-overlay` values longer than this.
const MAX_OVERLAY_LENGTH = 4200;

/** Renders `track` as a line on a minimal light map. */
export async function renderTrackMap(track: LineString): Promise<MapImage> {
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

// Builds the GeoJSON overlay, thinning the track until it fits the overlay
// length limit.
//
// TODO: improve / remove
function fitOverlay(track: LineString): string {
  // 5 decimals is ~1 m, far below one pixel at the zoom levels of a ride.
  const coordinates = track.coordinates.map(
    ([lon, lat]) => [round5(lon), round5(lat)] as [number, number],
  );

  for (let step = 1; ; step++) {
    const overlay = toOverlay(keepEvery(coordinates, step));
    if (overlay.length <= MAX_OVERLAY_LENGTH || step >= coordinates.length) {
      return overlay;
    }
  }
}

function toOverlay(coordinates: [number, number][]): string {
  return JSON.stringify({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: { type: "LineString", coordinates },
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
