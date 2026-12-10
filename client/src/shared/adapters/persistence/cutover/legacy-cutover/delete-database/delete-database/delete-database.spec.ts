import { describe, expect, it } from 'vitest';

import { deleteDatabase } from '#shared/adapters/persistence/cutover/legacy-cutover/delete-database';
import type { LegacyDatabaseFactory } from '#shared/adapters/persistence/cutover/legacy-cutover/types';

describe('deleteDatabase', () => {
  it('resolves when IndexedDB reports successful deletion', async () => {
    const request = Object.assign(new EventTarget(), { error: null });
    const factory: LegacyDatabaseFactory = {
      deleteDatabase: () => request,
    };
    const deletion = deleteDatabase(factory, 'legacy-db');

    request.dispatchEvent(new Event('success'));

    await expect(deletion).resolves.toBeUndefined();
  });
});
