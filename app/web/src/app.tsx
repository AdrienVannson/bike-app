import { useQueries } from "@tanstack/react-query";
import { RideCard } from "@/components/ride-card";
import { rideQuery } from "@/lib/api";

// TODO: list the user's rides once the API can.
const RIDE_IDS = [1, 2];

function App() {
  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-8">
      <h1 className="mb-6 font-heading text-2xl font-semibold">Rides</h1>
      <RideList />
    </main>
  );
}

function RideList() {
  const rides = useQueries({
    queries: RIDE_IDS.map(rideQuery),
    combine: (results) => ({
      data: results.flatMap((result) => (result.data ? [result.data] : [])),
      isPending: results.some((result) => result.isPending),
      error: results.find((result) => result.error)?.error ?? null,
    }),
  });

  if (rides.error) {
    return (
      <p className="text-sm text-destructive">Could not load the rides. {rides.error.message}</p>
    );
  }
  if (rides.isPending) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {rides.data.map((ride) => (
        <RideCard key={ride.id} ride={ride} />
      ))}
    </div>
  );
}

export default App;
