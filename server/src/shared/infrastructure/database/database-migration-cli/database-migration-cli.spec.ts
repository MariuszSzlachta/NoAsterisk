import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { runDatabaseMigrationCli } from '@shared/infrastructure/database/database-migration-cli';

jest.mock('drizzle-orm/node-postgres', () => ({
  drizzle: jest.fn().mockReturnValue({}),
}));

jest.mock('drizzle-orm/node-postgres/migrator', () => ({
  migrate: jest.fn().mockResolvedValue(undefined),
}));

describe('runDatabaseMigrationCli', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.mocked(drizzle).mockClear();
    jest.mocked(migrate).mockClear();
  });

  it('uses the configured connection and migrations folder', async () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      DB_HOST: 'db.internal',
      DB_PORT: '5434',
      DB_NAME: 'budget_migration',
      DB_USER: 'migration_user',
      DB_PASSWORD: 'synthetic-password',
      DB_SSL: 'true',
    });
    jest.spyOn(Pool.prototype, 'end').mockImplementation(() => undefined);

    await runDatabaseMigrationCli();

    expect(jest.mocked(drizzle).mock.calls[0]?.[0]).toMatchObject({
      options: {
        host: 'db.internal',
        port: 5434,
        database: 'budget_migration',
        user: 'migration_user',
        password: 'synthetic-password',
        ssl: { rejectUnauthorized: true },
      },
    });
    expect(migrate).toHaveBeenCalledWith(
      {},
      {
        migrationsFolder: './drizzle/migrations',
      },
    );
    expect(Pool.prototype.end).toHaveBeenCalledTimes(1);
  });
});
