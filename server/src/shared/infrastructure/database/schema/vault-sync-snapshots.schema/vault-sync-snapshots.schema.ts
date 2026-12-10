import {
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  unique,
  varchar,
} from 'drizzle-orm/pg-core';
import { vaults } from '@shared/infrastructure/database/schema/vaults.schema';
import { vaultDevices } from '@shared/infrastructure/database/schema/vault-devices.schema';

export const vaultSyncSnapshots = pgTable(
  'vault_sync_snapshots',
  {
    id: uuid('id').primaryKey(),
    vaultId: uuid('vault_id')
      .notNull()
      .references(() => vaults.id, { onDelete: 'cascade' }),
    deviceId: uuid('device_id')
      .notNull()
      .references(() => vaultDevices.id, { onDelete: 'cascade' }),
    keyId: varchar('key_id', { length: 128 }).notNull(),
    revision: integer('revision').notNull(),
    envelopeHash: varchar('envelope_hash', { length: 128 }).notNull(),
    previousEnvelopeHash: varchar('previous_envelope_hash', {
      length: 128,
    }).notNull(),
    header: text('header').notNull(),
    ciphertext: text('ciphertext').notNull(),
    signature: text('signature').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  },
  (table) => [
    unique('vault_sync_snapshots_vault_revision_unique').on(
      table.vaultId,
      table.revision,
    ),
  ],
);
