UPDATE "privacy_data_access_requests"
SET "purge_at" = (
  (("record"->>'closedAt')::timestamptz AT TIME ZONE 'Europe/Warsaw')::date
  + INTERVAL '12 months'
) AT TIME ZONE 'Europe/Warsaw'
WHERE "purge_at" IS NOT NULL AND "record"->>'closedAt' IS NOT NULL;
