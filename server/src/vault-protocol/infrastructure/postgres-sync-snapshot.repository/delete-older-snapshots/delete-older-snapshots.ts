import { and, eq, lt } from 'drizzle-orm';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { vaultSyncSnapshots } from '@shared/infrastructure/database/schema';

export const deleteOlderSnapshots = async (
  database: Pick<DrizzleDatabase, 'delete'>,
  vaultId: string,
  revision: number,
): Promise<number> => {
  const result = await database
    .delete(vaultSyncSnapshots)
    .where(
      and(
        eq(vaultSyncSnapshots.vaultId, vaultId),
        lt(vaultSyncSnapshots.revision, revision),
      ),
    );
  return result.rowCount ?? 0;
};
