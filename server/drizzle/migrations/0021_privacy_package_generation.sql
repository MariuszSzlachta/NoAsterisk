ALTER TABLE "privacy_data_access_audit" ADD COLUMN "generation_version" integer;
--> statement-breakpoint
CREATE UNIQUE INDEX "privacy_data_access_audit_generation_idx"
  ON "privacy_data_access_audit" ("request_id", "generation_version");
