import { describe, expect, it } from 'vitest';

import { BudgetDatabase } from '#shared/adapters/persistence/dexie/budget-database';
import { ENCRYPTED_DATABASE_NAME } from '#shared/adapters/persistence/dexie/database-name';
import { encryptedDatabase } from '#shared/adapters/persistence/dexie/encrypted-database-instance';

describe('encryptedDatabase', () => {
  it('provides the application database under its configured name', () => {
    expect(encryptedDatabase).toBeInstanceOf(BudgetDatabase);
    expect(encryptedDatabase.name).toBe(ENCRYPTED_DATABASE_NAME);
  });
});
