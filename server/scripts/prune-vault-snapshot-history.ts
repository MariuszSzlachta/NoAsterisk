import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { Pool } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { PostgresSyncSnapshotRepository } from '@vault-protocol/infrastructure/postgres-sync-snapshot.repository';

const run = async (): Promise<void> => {
  if (
    process.argv.length !== 3 ||
    process.argv[2] !== '--apply' ||
    !process.env.PGHOST ||
    !process.env.PGDATABASE ||
    !process.env.PGUSER
  ) {
    throw new Error('Specify PGHOST, PGDATABASE, PGUSER and --apply');
  }

  const pool = new Pool({
    connectionTimeoutMillis: 5_000,
    statement_timeout: 30_000,
  });
  try {
    const database = drizzle(pool, { schema });
    const repository = new PostgresSyncSnapshotRepository(database);
    const { vaultSyncSnapshots } = schema;
    const candidates = await database
      .select({ vaultId: vaultSyncSnapshots.vaultId })
      .from(vaultSyncSnapshots)
      .groupBy(vaultSyncSnapshots.vaultId)
      .having(sql`count(*) > 1`);

    let removed = 0;
    let failed = 0;
    for (const { vaultId } of candidates) {
      try {
        removed += await repository.pruneHistory(vaultId);
      } catch {
        failed += 1;
      }
    }
    process.stdout.write(
      `${JSON.stringify({ candidates: candidates.length, removed, failed })}\n`,
    );
    if (failed > 0) process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

void run().catch(() => {
  process.stderr.write(
    'Vault snapshot cleanup failed. Check the target configuration and connection.\n',
  );
  process.exitCode = 1;
});
