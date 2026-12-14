import type { Ride } from "@bike/shared";
import { MapIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { rideImageUrl } from "@/lib/api";

const kmFormat = new Intl.NumberFormat(undefined, {
  style: "unit",
  unit: "kilometer",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const meterFormat = new Intl.NumberFormat(undefined, {
  style: "unit",
  unit: "meter",
  maximumFractionDigits: 0,
});

// In the browser's time zone (the ride's own time zone isn't known).
// TODO store and use source timezone
const startTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "full",
  timeStyle: "short",
});

/** A duration in seconds, as e.g. "1h 38m" or "42m". */
function formatDuration(seconds: number): string {
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes.toString().padStart(2, "0")}m` : `${minutes}m`;
}

export function RideCard({ ride }: { ride: Ride }) {
  return (
    <Card className="pt-0">
      <MapPreview ride={ride} />
      <CardHeader>
        <CardTitle>{ride.name}</CardTitle>
        <CardDescription>
          <time dateTime={ride.startTime.toISOString()}>
            {startTimeFormat.format(ride.startTime)}
          </time>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-3 gap-4">
          <Stat label="Distance" value={kmFormat.format(ride.distance / 1000)} />
          <Stat label="Moving time" value={formatDuration(ride.movingTime)} />
          <Stat
            label="Elevation gain"
            value={ride.elevationGain === null ? "—" : meterFormat.format(ride.elevationGain)}
          />
        </dl>
      </CardContent>
    </Card>
  );
}

function MapPreview({ ride }: { ride: Ride }) {
  return (
    <div className="relative aspect-2/1 bg-muted">
      {ride.hasTrack ? (
        <img
          src={rideImageUrl(ride.id)}
          alt="Map of the ride"
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-muted-foreground">
          <MapIcon className="size-6" />
          <span className="text-xs">No map</span>
        </div>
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
