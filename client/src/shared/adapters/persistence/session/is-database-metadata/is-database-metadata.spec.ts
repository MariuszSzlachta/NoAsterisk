import { describe, expect, it } from 'vitest';

import {
  CRYPTO_VERSION,
  IV_LENGTH,
  SALT_LENGTH,
  SENTINEL_COLLECTION,
} from '#shared/adapters/persistence/crypto';
import {
  DATABASE_METADATA_ID,
  PERSISTENCE_CRYPTO_VERSION,
  PERSISTENCE_SCHEMA_VERSION,
} from '#shared/adapters/persistence/ports';
import { isDatabaseMetadata } from '#shared/adapters/persistence/session/is-database-metadata';

describe('isDatabaseMetadata', () => {
  it('accepts metadata with a matching sentinel and rejects invalid versions', () => {
    const metadata = {
      id: DATABASE_METADATA_ID,
      salt: new ArrayBuffer(SALT_LENGTH),
      schemaVersion: PERSISTENCE_SCHEMA_VERSION,
      cryptoVersion: PERSISTENCE_CRYPTO_VERSION,
      sentinel: {
        id: 'verification',
        collection: SENTINEL_COLLECTION,
        ciphertext: new ArrayBuffer(16),
        iv: new ArrayBuffer(IV_LENGTH),
        cryptoVersion: CRYPTO_VERSION,
        updatedAt: 1_767_139_200_000,
      },
      legacyMigration: 'pending',
      updatedAt: 1_767_139_200_000,
    };

    expect(isDatabaseMetadata(metadata)).toBe(true);
    expect(isDatabaseMetadata({ ...metadata, salt: new ArrayBuffer(1) })).toBe(
      false,
    );
    expect(
      isDatabaseMetadata({ ...metadata, legacyMigration: 'unknown' }),
    ).toBe(false);
  });
});
