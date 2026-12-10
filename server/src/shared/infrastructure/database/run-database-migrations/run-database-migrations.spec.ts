import { runDatabaseMigrations } from '@shared/infrastructure/database/run-database-migrations';

describe('runDatabaseMigrations', () => {
  it('applies migrations before closing the database pool', async () => {
    const applyMigrations = jest.fn(async () => undefined);
    const closePool = jest.fn(async () => undefined);

    await runDatabaseMigrations(applyMigrations, closePool);

    expect(applyMigrations).toHaveBeenCalledTimes(1);
    expect(closePool).toHaveBeenCalledTimes(1);
    const applyOrder = applyMigrations.mock.invocationCallOrder[0];
    const closeOrder = closePool.mock.invocationCallOrder[0];
    if (applyOrder === undefined || closeOrder === undefined) {
      throw new Error('Expected both migration effects');
    }

    expect(applyOrder).toBeLessThan(closeOrder);
  });
});
