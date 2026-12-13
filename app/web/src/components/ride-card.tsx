import type { Ride } from "@bike/shared";
import { MapIcon } from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { rideImageUrl } from "@/lib/api";

const kmFormat = new Intl.NumberFormat(undefined, {
  style: "unit",
  unit: "kilometer",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function RideCard({ ride }: { ride: Ride }) {
  return (
    <Card className="pt-0">
      <MapPreview rideId={ride.id} />
      <CardHeader>
        {/* TODO: start time not returned by the API yet. */}
        <CardTitle>Sunday, October 4, 2026</CardTitle>
        <CardDescription>8:30 AM</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-4">
          <Stat label="Distance" value={kmFormat.format(ride.distance / 1000)} />
          {/* TODO: duration not returned by the API yet. */}
          <Stat label="Duration" value="1h 38m" />
        </dl>
      </CardContent>
    </Card>
  );
}

function MapPreview({ rideId }: { rideId: number }) {
  // The API answers 404 for rides without a track.
  // TODO: any error (503 while the DB resumes, 500, network) also ends up as
  // "No map", with no retry. Remove this check once the API returns a boolean
  // saying whether the ride has a map, and only render the image when it does.
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-2/1 bg-muted">
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-muted-foreground">
          <MapIcon className="size-6" />
          <span className="text-xs">No map</span>
        </div>
      ) : (
        <img
          src={rideImageUrl(rideId)}
          alt="Map of the ride"
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
