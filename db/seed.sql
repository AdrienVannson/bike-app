-- Sample data for development. Assumes an empty database (e.g. right after
-- `pnpm db:dev:reset`): `pnpm db:dev:seed`.
--
-- Same format rules as schema.sql: end each statement with `;` at the end of
-- a line.
INSERT INTO
  rides (
    user_id,
    source,
    name,
    start_time,
    end_time,
    moving_time,
    distance,
    elevation_gain,
    simplified_track
  )
VALUES
  (
    1,
    'garmin',
    'Lac d''Annecy loop',
    '2026-10-04 08:30:00+02',
    '2026-10-04 10:15:00+02',
    5880,
    42195,
    412,
    -- Two lines: a pause between 6.2207 45.7527 and 6.3000 45.7000.
    ST_GeomFromText (
      'MULTILINESTRING((6.1294 45.8992, 6.1702 45.8650, 6.2105 45.8031, 6.2207 45.7527), (6.3000 45.7000, 6.1862 45.7853, 6.1530 45.8478, 6.1294 45.8992))',
      4326
    )
  ),
  (
    1,
    'strava',
    'Evening Ride',
    '2026-10-11 17:45:00+02',
    '2026-10-11 18:30:00+02',
    2520,
    12500.5,
    98.4,
    ST_GeomFromText (
      'MULTILINESTRING((4.8357 45.7640, 4.8520 45.7712, 4.8619 45.7797, 4.8551 45.7861, 4.8402 45.7790, 4.8357 45.7640))',
      4326
    )
  ),
  (
    1,
    'garmin',
    'Indoor Cycling',
    '2026-10-25 07:15:00+01',
    '2026-10-25 09:45:00+01',
    9000,
    80300,
    NULL,
    NULL
  ),
  (
    2,
    'strava',
    'Paris to Boulogne',
    '2026-10-18 09:00:00+02',
    '2026-10-18 10:20:00+02',
    4140,
    25000,
    156,
    ST_GeomFromText (
      'MULTILINESTRING((2.3522 48.8566, 2.2945 48.8584, 2.2489 48.8462, 2.2752 48.8299, 2.3300 48.8400, 2.3522 48.8566))',
      4326
    )
  ),
  (
    2,
    'garmin',
    'Afternoon Ride',
    '2026-11-01 14:20:00+01',
    '2026-11-01 14:42:00+01',
    1200,
    5300.25,
    31,
    ST_GeomFromText (
      'MULTILINESTRING((2.3522 48.8566, 2.3610 48.8650, 2.3700 48.8600, 2.3522 48.8566))',
      4326
    )
  );
