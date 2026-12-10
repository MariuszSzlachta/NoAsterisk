import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type { JsonValue } from '@shared/types/json-value';

export const privacyDataAccessRequests = pgTable(
  'privacy_data_access_requests',
  {
    id: uuid('id').primaryKey(),
    version: integer('version').notNull(),
    record: jsonb('record').$type<JsonValue>().notNull(),
    retainedCollection: text('retained_collection'),
    purgeAt: timestamp('purge_at', { withTimezone: true }),
  },
);
