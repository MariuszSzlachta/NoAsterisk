import { describe, expect, it } from 'vitest';

import { getAccountDatabaseName } from '#shared/adapters/persistence/dexie/database-name';

describe('getAccountDatabaseName', () => {
  it('combines the account identity with the encrypted database name', () => {
    expect(getAccountDatabaseName('user-1', 'workspace-1')).toBe(
      'budgetflow-encrypted-financial-data:user-1:workspace-1',
    );
  });
});
