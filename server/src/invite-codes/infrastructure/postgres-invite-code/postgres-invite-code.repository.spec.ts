import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { PostgresInviteCodeRepository } from '@invite-codes/infrastructure/postgres-invite-code';
import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';

describe('PostgresInviteCodeRepository', () => {
  it('inserts the invite code and returns the saved domain object', async () => {
    const { database, query } = createPostgresQueryFixture();
    const repository = new PostgresInviteCodeRepository(database);
    const inviteCode = new InviteCode(
      'invite-1',
      'ABCD1234',
      'admin-1',
      InviteCodeStatus.Available,
      new Date('2025-01-02T03:04:05.000Z'),
      undefined,
      undefined,
      undefined,
    );

    await expect(repository.save(inviteCode)).resolves.toBe(inviteCode);

    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]?.[0].text).toContain(
      'insert into "invite_codes"',
    );
    expect(query.mock.calls[0]?.[1]).toEqual(
      expect.arrayContaining([
        'invite-1',
        'ABCD1234',
        'admin-1',
        InviteCodeStatus.Available,
      ]),
    );
  });
});
