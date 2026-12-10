import type { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import type { InviteCodeResponseDto } from '@invite-codes/application/dto/invite-code-response';

export const getInviteCodeResponseStatus = (
  inviteCode: InviteCode,
): InviteCodeResponseDto['status'] => {
  if (
    inviteCode.status === InviteCodeStatus.Available &&
    inviteCode.expiresAt !== undefined &&
    inviteCode.expiresAt < new Date()
  ) {
    return 'Expired';
  }

  switch (inviteCode.status) {
    case InviteCodeStatus.Available:
      return 'Available';
    case InviteCodeStatus.Used:
      return 'Used';
    case InviteCodeStatus.Expired:
      return 'Expired';
  }
};
