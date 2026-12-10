import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresTransactionRepository } from '@transactions/infrastructure/postgres-transaction-repository';

describe('PostgresTransactionRepository', () => {
  it('does not issue an insert for an empty batch', async () => {
    const pool = new Pool({
      host: 'localhost',
      port: 5432,
      database: 'budget_test',
      user: 'budget_test',
      password: 'synthetic-password',
    });
    const query = jest.spyOn(pool, 'query');
    const repository = new PostgresTransactionRepository(
      drizzle(pool, { schema }),
    );

    await repository.saveMany([]);

    expect(query).not.toHaveBeenCalled();
    await pool.end();
  });
});
