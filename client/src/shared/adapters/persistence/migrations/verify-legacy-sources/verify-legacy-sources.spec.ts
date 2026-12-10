import { describe, expect, it } from 'vitest';

import { encryptRecord } from '#shared/adapters/persistence/crypto';
import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { LEGACY_MIGRATION_MESSAGES } from '#shared/adapters/persistence/migrations/legacy-migration-messages';
import type { EncryptedLegacySource } from '#shared/adapters/persistence/migrations/legacy-types';
import { isCategoryInfo } from '#shared/adapters/persistence/migrations/legacy-validators/is-category-info';
import { verifyLegacySources } from '#shared/adapters/persistence/migrations/verify-legacy-sources';

describe('verifyLegacySources', () => {
  it('reads and decrypts every stored envelope for each migrated source', async () => {
    const database = new BudgetDatabase(`legacy-verify-${crypto.randomUUID()}`);
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const record = { id: 'food', label: 'Jedzenie', color: 'green' };
    const envelope = await encryptRecord('categories', 'food', record, key);
    const source: EncryptedLegacySource = {
      source: {
        key: 'legacy-categories',
        collection: 'categories',
        stateField: 'categories',
        validator: isCategoryInfo,
      },
      envelopes: [envelope],
    };

    try {
      await database.open();
      await database.records.put(envelope);

      await expect(verifyLegacySources(database, [source], key)).resolves.toBe(
        undefined,
      );
    } finally {
      database.close();
      await database.delete();
    }
  });

  it('fails verification when a stored source is incomplete', async () => {
    const database = new BudgetDatabase(`legacy-verify-${crypto.randomUUID()}`);
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const record = { id: 'food', label: 'Jedzenie', color: 'green' };
    const envelope = await encryptRecord('categories', 'food', record, key);
    const source: EncryptedLegacySource = {
      source: {
        key: 'legacy-categories',
        collection: 'categories',
        stateField: 'categories',
        validator: isCategoryInfo,
      },
      envelopes: [envelope],
    };

    try {
      await database.open();

      await expect(
        verifyLegacySources(database, [source], key),
      ).rejects.toThrow(LEGACY_MIGRATION_MESSAGES.verificationFailed);
    } finally {
      database.close();
      await database.delete();
    }
  });
});
