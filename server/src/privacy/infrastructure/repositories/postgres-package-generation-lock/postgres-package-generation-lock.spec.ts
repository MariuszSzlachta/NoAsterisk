import { PostgresPackageGenerationLock } from '@privacy/infrastructure/repositories/postgres-package-generation-lock';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';

describe('PostgresPackageGenerationLock', () => {
  it('holds a scoped advisory lock during preparation and commits after the callback', async () => {
    const { database, query } = createPostgresQueryFixture();
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ acquired: true }] });
    const adapter = new PostgresPackageGenerationLock({ database });
    await expect(
      adapter.run('CASE', 3, async () => {
        expect(query.mock.calls).toHaveLength(2);
        expect(query.mock.lastCall?.[0].text).toContain(
          'pg_try_advisory_xact_lock',
        );
        expect(query.mock.lastCall?.[1]).toEqual(['privacy:package:case:3']);
        return { revision: 4 };
      }),
    ).resolves.toEqual({ revision: 4 });
    expect(query.mock.lastCall?.[0].text).toBe('commit');
  });

  it('does not run the callback if a worker already holds the lock', async () => {
    const { database, query } = createPostgresQueryFixture();
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ acquired: false }] });
    const generate = jest.fn<Promise<{ readonly revision: number }>, []>();
    await expect(
      new PostgresPackageGenerationLock({ database }).run('case', 3, generate),
    ).resolves.toBeUndefined();
    expect(generate).not.toHaveBeenCalled();
  });

  it('reports the scoped lock status without starting a transaction', async () => {
    const { database, query } = createPostgresQueryFixture();
    query
      .mockResolvedValueOnce({ rows: [{ active: true }] })
      .mockResolvedValueOnce({ rows: [{ active: false }] });
    const adapter = new PostgresPackageGenerationLock({ database });
    await expect(adapter.isActive('case', 3)).resolves.toBe(true);
    await expect(adapter.isActive('case', 4)).resolves.toBe(false);
    expect(query.mock.calls[0]?.[0].text).toContain('pg_locks');
    expect(query.mock.calls[0]?.[1]).toEqual(['privacy:package:case:3']);
    expect(query.mock.calls[1]?.[1]).toEqual(['privacy:package:case:4']);
  });

  it('rolls back the lock transaction after a failed generation', async () => {
    const { database, query } = createPostgresQueryFixture();
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ acquired: true }] });
    const generate = jest
      .fn<Promise<{ readonly revision: number }>, []>()
      .mockRejectedValue(new Error('failed'));
    await expect(
      new PostgresPackageGenerationLock({ database }).run('case', 3, generate),
    ).rejects.toThrow('failed');
    expect(query.mock.lastCall?.[0].text).toBe('rollback');
  });
});
