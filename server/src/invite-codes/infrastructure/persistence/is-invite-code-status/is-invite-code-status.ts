import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { inviteCodeStatusValues } from '@invite-codes/domain/invite-code-status-values';

export const isInviteCodeStatus = (value: string): value is InviteCodeStatus =>
  inviteCodeStatusValues.includes(value);
