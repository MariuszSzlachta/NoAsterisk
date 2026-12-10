import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';
import { workspaces } from '@shared/infrastructure/database/schema/workspaces.schema';
import type { JsonValue } from '@shared/types/json-value';

export const importProfiles = pgTable(
  'import_profiles',
  {
    id: uuid('id').primaryKey(),
    workspaceId: uuid('workspace_id')
      .notNull()
      .references(() => workspaces.id),
    name: varchar('name', { length: 100 }).notNull(),
    bankName: varchar('bank_name', { length: 100 }),
    columnMapping: jsonb('column_mapping').$type<JsonValue>().notNull(),
    parserConfig: jsonb('parser_config').$type<JsonValue>().notNull(),
    anonymizationConfig: jsonb('anonymization_config')
      .$type<JsonValue>()
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('idx_import_profiles_workspace').on(table.workspaceId)],
);
