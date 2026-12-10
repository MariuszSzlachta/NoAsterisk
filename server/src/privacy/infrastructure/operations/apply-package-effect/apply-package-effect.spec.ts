import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { applyPackageEffect } from '@privacy/infrastructure/operations/apply-package-effect';

describe('applyPackageEffect', () => {
  it('keeps the existing package without issuing a database mutation', async (): Promise<void> => {
    const { database, query } = createPostgresQueryFixture();

    await database.transaction(async (transaction) => {
      await expect(
        applyPackageEffect(transaction, 'request-1', { kind: 'Keep' }),
      ).resolves.toBe(true);
    });
    expect(query.mock.calls.map(([statement]) => statement.text)).toEqual([
      'begin',
      'commit',
    ]);
  });
});
