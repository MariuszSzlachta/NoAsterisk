import { readSubjectVault } from '@privacy/infrastructure/operations/read-subject-vault';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';
import { persistedSecretFieldPattern } from '@privacy/infrastructure/operations/read-subject-vault/persisted-secret-field-pattern';

describe('readSubjectVault', () => {
  const scope = {
    userId: 'subject',
    workspaceId: 'workspace',
    cutoff: new Date('2026-03-01'),
  };

  it('queries each source with both account and workspace scope and returns empty for no matches', async () => {
    const { database, query } = createPostgresQueryFixture();
    await expect(readSubjectVault(database, scope)).resolves.toEqual([]);
    expect(query).toHaveBeenCalledTimes(6);
    expect(
      query.mock.calls.every(
        ([, params]) =>
          params.includes(scope.userId) && params.includes(scope.workspaceId),
      ),
    ).toBe(true);
  });

  it('includes scoped snapshot, rotation and enrollment metadata while excluding raw payloads', async () => {
    const { database, query } = createPostgresQueryFixture();
    const recorded = '2026-02-01T00:00:00.000Z';
    query.mockImplementation(async ({ text }) => {
      if (text.includes('from "vault_sync_snapshots"')) {
        return {
          rows: [
            [
              'snapshot',
              'vault',
              'device',
              'key',
              4,
              'hash',
              'previous',
              'signature',
              'public',
              recorded,
            ],
          ],
        };
      }

      if (text.includes('from "vault_rotations"')) {
        return {
          rows: [['rotation', 'vault', 'key', 'next', '2', 'suite', recorded]],
        };
      }

      if (text.includes('from "signed_enrollment_challenges"')) {
        return {
          rows: [['enrollment', 'device', 'vault', recorded, recorded, null]],
        };
      }

      return { rows: [] };
    });
    await expect(readSubjectVault(database, scope)).resolves.toEqual([
      {
        snapshots: [
          expect.objectContaining({
            snapshotId: 'snapshot',
            revision: 4,
            signature: 'signature',
          }),
        ],
        rotations: [
          expect.objectContaining({
            rotationId: 'rotation',
            nextKeyId: 'next',
          }),
        ],
        operations: [
          {
            type: 'signed enrollment',
            operations: [
              expect.objectContaining({ operationId: 'enrollment' }),
            ],
          },
        ],
      },
    ]);
    expect(
      query.mock.calls.map(([statement]) => statement.text).join('\n'),
    ).not.toMatch(persistedSecretFieldPattern);
  });
});
