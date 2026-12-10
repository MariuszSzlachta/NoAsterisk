import { describe, expect, it } from 'vitest';

import type { LegacyDatabaseFactory } from '#shared/adapters/persistence/cutover/legacy-cutover/types';
import { verifyDeleted } from '#shared/adapters/persistence/cutover/legacy-cutover/verify-deleted';

describe('verifyDeleted', () => {
  it('accepts a database list without the names scheduled for deletion', async () => {
    const factory: LegacyDatabaseFactory = {
      deleteDatabase: () => ({ addEventListener: () => undefined }),
      databases: () => Promise.resolve([{ name: 'remaining-db' }]),
    };

    await expect(
      verifyDeleted(factory, ['deleted-db']),
    ).resolves.toBeUndefined();
  });
});
