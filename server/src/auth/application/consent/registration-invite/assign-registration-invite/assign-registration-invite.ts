import type { InviteCodeRepository } from '@invite-codes/domain/ports/invite-code.repository';

export const assignRegistrationInvite = async (
  codeId: string,
  userId: string,
  repository: InviteCodeRepository,
): Promise<void> => {
  const code = await repository.findById(codeId);

  if (!code) {
    return;
  }

  await repository.save(code.assignUser(userId));
};
