CREATE TABLE "privacy_data_access_requests" (
  "id" uuid PRIMARY KEY,
  "version" integer NOT NULL,
  "record" jsonb NOT NULL,
  "retained_collection" text,
  "purge_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "privacy_data_access_packages" (
  "request_id" uuid PRIMARY KEY REFERENCES "privacy_data_access_requests"("id") ON DELETE CASCADE,
  "revision" integer NOT NULL,
  "encrypted_package" text NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "grant_digest" text
);
--> statement-breakpoint
CREATE INDEX "privacy_data_access_packages_expiry_idx" ON "privacy_data_access_packages" ("expires_at");
--> statement-breakpoint
CREATE TABLE "privacy_data_access_audit" (
  "request_id" uuid NOT NULL REFERENCES "privacy_data_access_requests"("id") ON DELETE CASCADE,
  "version" integer NOT NULL,
  "actor_ref" uuid,
  "at" timestamp with time zone NOT NULL,
  "action" varchar(32) NOT NULL,
  "idempotency_key" uuid,
  "fingerprint" varchar(64),
  "package_revision" integer,
  "package_digest" varchar(64),
  PRIMARY KEY ("request_id", "version")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "privacy_data_access_audit_idempotency_idx"
  ON "privacy_data_access_audit" ("request_id", "idempotency_key");
