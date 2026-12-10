import { DomainError } from '@budget/domain';
import type { InviteCodeRepository } from '@invite-codes/domain/ports/invite-code.repository';

export const claimRegistrationInvite = async (
  code: string,
  repository: InviteCodeRepository,
): Promise<string> => {
  const inviteCode = await repository.findByCode(code);

  if (!inviteCode || !inviteCode.isAvailable()) {
    throw new DomainError('Invalid invite code');
  }

  const redeemed = inviteCode.redeem('pending');
  await repository.save(redeemed);

  return inviteCode.id;
};
