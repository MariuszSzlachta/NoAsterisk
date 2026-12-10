import { sql } from 'drizzle-orm';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';

describe('Retired backend import profile storage', () => {
  it('does not provision the import profiles table in the migrated schema', async () => {
    const { database, pool } = await createPostgresTestConnection();

    try {
      const result = await database.execute<{
        readonly relation: string | null;
      }>(sql`select to_regclass('public.import_profiles') as relation`);
      expect(result.rows).toEqual([{ relation: null }]);
    } finally {
      await pool.end();
    }
  });
});
