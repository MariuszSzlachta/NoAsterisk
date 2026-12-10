import { randomUUID } from 'node:crypto';
import { createPostgresTestConnection } from '@shared/testing/postgres-test-connection/create-postgres-test-connection';
import type { PostgresTestConnection } from '@shared/testing/postgres-test-connection/types';
import { PostgresPackageGenerationLock } from '@privacy/infrastructure/repositories/postgres-package-generation-lock';

describe('Package generation lock against PostgreSQL', () => {
  it('admits only one worker per case version across connections and releases on failure', async () => {
    const connection: PostgresTestConnection =
      await createPostgresTestConnection();
    try {
      const first = new PostgresPackageGenerationLock(connection);
      const other = new PostgresPackageGenerationLock(connection);
      const caseId = randomUUID();
      const waitForResult = jest
        .fn<Promise<{ readonly revision: number }>, []>()
        .mockResolvedValue({ revision: 3 });

      await expect(
        first.run(caseId, 1, async () => {
          await expect(other.isActive(caseId, 1)).resolves.toBe(true);
          await expect(other.isActive(caseId, 2)).resolves.toBe(false);
          await expect(
            other.run(caseId, 1, waitForResult),
          ).resolves.toBeUndefined();
          expect(waitForResult).not.toHaveBeenCalled();
          await expect(other.run(caseId, 2, waitForResult)).resolves.toEqual({
            revision: 3,
          });
          throw new Error('Generation failed');
        }),
      ).rejects.toThrow('Generation failed');

      await expect(other.run(caseId, 1, waitForResult)).resolves.toEqual({
        revision: 3,
      });
      expect(waitForResult).toHaveBeenCalledTimes(2);
      await expect(other.isActive(caseId, 1)).resolves.toBe(false);
    } finally {
      await connection.pool.end();
    }
  });
});
