import { InviteCode } from '@invite-codes/domain/invite-code';
import { isInviteCodeStatus } from '@invite-codes/infrastructure/persistence/is-invite-code-status';
import { inviteCodes } from '@shared/infrastructure/database/schema';

export const mapInviteCodeRow = (
  row: typeof inviteCodes.$inferSelect | undefined,
): InviteCode | undefined => {
  if (row === undefined) {
    return undefined;
  }

  if (!isInviteCodeStatus(row.status)) {
    throw new Error(
      `Corrupted DB data: invalid invite code status '${row.status}'`,
    );
  }

  return new InviteCode(
    row.id,
    row.code,
    row.createdBy,
    row.status,
    row.createdAt,
    row.expiresAt ?? undefined,
    row.usedBy ?? undefined,
    row.usedAt ?? undefined,
  );
};
