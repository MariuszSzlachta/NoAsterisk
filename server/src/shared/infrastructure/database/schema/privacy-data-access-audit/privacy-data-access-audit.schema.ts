import {
  integer,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { privacyDataAccessRequests } from '@shared/infrastructure/database/schema/privacy-data-access-requests';

export const privacyDataAccessAudit = pgTable(
  'privacy_data_access_audit',
  {
    requestId: uuid('request_id')
      .notNull()
      .references(() => privacyDataAccessRequests.id, { onDelete: 'cascade' }),
    version: integer('version').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull(),
    actorRef: uuid('actor_ref'),
    action: varchar('action', { length: 32 }).notNull(),
    idempotencyKey: uuid('idempotency_key'),
    fingerprint: varchar('fingerprint', { length: 64 }),
    packageRevision: integer('package_revision'),
    packageDigest: varchar('package_digest', { length: 64 }),
    generationVersion: integer('generation_version'),
  },
  (table) => [
    primaryKey({ columns: [table.requestId, table.version] }),
    uniqueIndex('privacy_data_access_audit_generation_idx').on(
      table.requestId,
      table.generationVersion,
    ),
    uniqueIndex('privacy_data_access_audit_idempotency_idx').on(
      table.requestId,
      table.idempotencyKey,
    ),
  ],
);
