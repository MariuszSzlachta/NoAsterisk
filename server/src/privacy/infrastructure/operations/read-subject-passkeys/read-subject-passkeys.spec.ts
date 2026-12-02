import { readSubjectPasskeys } from '@privacy/infrastructure/operations/read-subject-passkeys';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';

describe('readSubjectPasskeys', () => {
  const scope = {
    userId: 'subject',
    workspaceId: 'workspace',
    cutoff: new Date('2026-03-01'),
  };

  it('returns an empty result only if neither credentials nor operations exist', async () => {
    const { database, query } = createPostgresQueryFixture();
    await expect(readSubjectPasskeys(database, scope)).resolves.toEqual([]);
    expect(query).toHaveBeenCalledTimes(2);
    expect(
      query.mock.calls.every(([, parameters]) =>
        parameters.includes(scope.userId),
      ),
    ).toBe(true);
    expect(
      query.mock.calls.every(([statement]) =>
        statement.text.includes('"created_at" <='),
      ),
    ).toBe(true);
  });

  it('projects retained passkeys and operations without a live-only filter or challenge secret', async () => {
    const { database, query } = createPostgresQueryFixture();
    const recorded = '2026-02-01T00:00:00.000Z';
    query
      .mockResolvedValueOnce({
        rows: [
          [
            'credential',
            'public-key',
            'usb',
            1,
            'singleDevice',
            0,
            recorded,
            null,
            recorded,
          ],
        ],
      })
      .mockResolvedValueOnce({
        rows: [['op', 'registration', 'device', recorded, recorded, null]],
      });
    await expect(readSubjectPasskeys(database, scope)).resolves.toEqual([
      {
        credentials: [
          expect.objectContaining({
            credentialId: 'credential',
            revokedAt: new Date(recorded),
          }),
        ],
        operations: [
          expect.objectContaining({ operationId: 'op', deviceId: 'device' }),
        ],
      },
    ]);
    expect(query.mock.calls[0]?.[0].text).not.toContain('"revoked_at" is null');
    expect(query.mock.calls[1]?.[0].text).not.toContain('"challenge"');
  });
});
