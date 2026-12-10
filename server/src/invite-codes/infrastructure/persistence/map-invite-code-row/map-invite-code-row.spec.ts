import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { mapInviteCodeRow } from '@invite-codes/infrastructure/persistence/map-invite-code-row';
import { inviteCodes } from '@shared/infrastructure/database/schema';

describe('mapInviteCodeRow', () => {
  it('maps persisted nullable fields to an invite code', () => {
    const row = {
      id: 'id-1',
      code: 'ABCD1234',
      createdBy: 'admin-1',
      status: InviteCodeStatus.Used,
      createdAt: new Date('2025-01-02T03:04:05.000Z'),
      expiresAt: null,
      usedBy: 'user-1',
      usedAt: new Date('2025-02-03T04:05:06.000Z'),
    } satisfies typeof inviteCodes.$inferSelect;

    expect(mapInviteCodeRow(row)).toMatchObject({
      id: row.id,
      code: row.code,
      createdBy: row.createdBy,
      status: InviteCodeStatus.Used,
      createdAt: row.createdAt,
      expiresAt: undefined,
      usedBy: row.usedBy,
      usedAt: row.usedAt,
    });
  });

  it('returns undefined for a missing row', () => {
    expect(mapInviteCodeRow(undefined)).toBeUndefined();
  });

  it('rejects invalid persisted statuses', () => {
    const row = {
      id: 'id-1',
      code: 'ABCD1234',
      createdBy: 'admin-1',
      status: 'Revoked',
      createdAt: new Date('2025-01-02T03:04:05.000Z'),
      expiresAt: null,
      usedBy: null,
      usedAt: null,
    } satisfies typeof inviteCodes.$inferSelect;

    expect(() => mapInviteCodeRow(row)).toThrow(
      "Corrupted DB data: invalid invite code status 'Revoked'",
    );
  });
});
