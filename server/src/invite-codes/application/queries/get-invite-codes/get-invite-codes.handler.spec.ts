import { InviteCode } from '@invite-codes/domain/invite-code';
import { GetInviteCodesHandler } from '@invite-codes/application/queries/get-invite-codes';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';

describe('GetInviteCodesHandler', () => {
  it('returns an empty array when no invite codes exist', async () => {
    const handler = new GetInviteCodesHandler(
      new InMemoryInviteCodeRepository(),
    );

    await expect(handler.execute()).resolves.toEqual([]);
  });

  it('returns response DTOs for the stored invite codes', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });
    await repository.save(inviteCode);
    const handler = new GetInviteCodesHandler(repository);

    await expect(handler.execute()).resolves.toEqual([
      {
        id: inviteCode.id,
        code: inviteCode.code,
        status: 'Available',
        createdAt: inviteCode.createdAt.toISOString(),
        expiresAt: null,
        usedBy: null,
        usedAt: null,
      },
    ]);
  });
});
