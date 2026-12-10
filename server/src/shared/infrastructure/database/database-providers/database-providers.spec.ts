import { Pool } from 'pg';
import { databaseProviders } from '@shared/infrastructure/database/database-providers';

jest.mock('pg', () => ({
  Pool: jest
    .fn()
    .mockImplementation((configuration: object) => ({ configuration })),
}));

describe('databaseProviders', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.mocked(Pool).mockClear();
  });

  it('creates a PostgreSQL pool from the configured connection settings', () => {
    jest.replaceProperty(process, 'env', {
      ...process.env,
      DB_HOST: 'db.internal',
      DB_PORT: '5433',
      DB_NAME: 'budget_test',
      DB_USER: 'budget_test_user',
      DB_PASSWORD: 'synthetic-password',
      DB_SSL: 'true',
      DB_POOL_MAX: '7',
    });
    const poolProvider = databaseProviders[0];
    if (poolProvider === undefined || !('useFactory' in poolProvider)) {
      throw new Error('Expected the pool provider');
    }

    poolProvider.useFactory();

    expect(Pool).toHaveBeenCalledWith({
      host: 'db.internal',
      port: 5433,
      database: 'budget_test',
      user: 'budget_test_user',
      password: 'synthetic-password',
      ssl: { rejectUnauthorized: true },
      max: 7,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      statement_timeout: 10000,
    });
  });
});
