-- The whole database schema. Running it recreates everything from scratch and
-- DELETES ALL DATA: `pnpm db:dev:reset` (or db:test:reset).
--
-- db/scripts/sql.ts sends statements one at a time through the RDS
-- Data API, so end each statement with `;` at the end of a line, with no
-- comment after it. `;` inside $$-quoted bodies is fine.
DROP SCHEMA IF EXISTS public CASCADE;

CREATE SCHEMA public;

GRANT USAGE ON SCHEMA public TO PUBLIC;

CREATE EXTENSION postgis;

-- Whether a track has at least one line, and at least two points in every line.
-- TODO: test that invalid tracks are rejected.
CREATE FUNCTION is_valid_track (track geometry) RETURNS boolean IMMUTABLE STRICT PARALLEL SAFE RETURN ST_NumGeometries (track) >= 1
AND (
  SELECT
    min(ST_NPoints (ST_GeometryN (track, i))) >= 2
  FROM
    generate_series(1, ST_NumGeometries (track)) AS i
);

-- Where a ride was imported from.
CREATE TYPE ride_source AS ENUM('garmin', 'strava');

CREATE TABLE rides (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id bigint NOT NULL,
  source ride_source NOT NULL,
  -- When the ride was added to the database.
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL CHECK (end_time >= start_time),
  -- Seconds spent moving, at most the elapsed time (end_time - start_time).
  moving_time double precision NOT NULL CHECK (
    moving_time >= 0
    AND moving_time <= extract(
      epoch
      FROM
        end_time - start_time
    )
  ),
  distance double precision NOT NULL CHECK (distance >= 0), -- meters
  -- Meters. NULL if unknown (e.g. no altitude data).
  elevation_gain double precision CHECK (elevation_gain >= 0),
  -- MultiLineString: one line per uninterrupted segment, pause between lines.
  -- NULL if the ride has no track. Each segment should have at least two points
  simplified_track geometry (MultiLineString, 4326) CONSTRAINT rides_simplified_track_check CHECK (is_valid_track (simplified_track)) -- TODO: give precise limit of nb of points
);

-- A user's rides, most recent first.
CREATE INDEX rides_user_id_start_time_idx ON rides (user_id, start_time DESC);
