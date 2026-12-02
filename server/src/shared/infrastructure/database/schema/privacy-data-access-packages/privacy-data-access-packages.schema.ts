import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { privacyDataAccessRequests } from '@shared/infrastructure/database/schema/privacy-data-access-requests';

export const privacyDataAccessPackages = pgTable(
  'privacy_data_access_packages',
  {
    requestId: uuid('request_id')
      .primaryKey()
      .references(() => privacyDataAccessRequests.id, { onDelete: 'cascade' }),
    revision: integer('revision').notNull(),
    encryptedPackage: text('encrypted_package').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    grantDigest: text('grant_digest'),
  },
  (table) => [
    index('privacy_data_access_packages_expiry_idx').on(table.expiresAt),
  ],
);
