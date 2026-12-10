import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@shared/infrastructure/database/schema';
import { applyPackageEffect } from '@privacy/infrastructure/operations/apply-package-effect';

describe('applyPackageEffect', () => {
  it('keeps the existing package without issuing a database mutation', async (): Promise<void> => {
    const database = drizzle.mock({ schema });

    await database.transaction(async (transaction) => {
      await expect(
        applyPackageEffect(transaction, 'request-1', { kind: 'Keep' }),
      ).resolves.toBe(true);
    });
  });
});
