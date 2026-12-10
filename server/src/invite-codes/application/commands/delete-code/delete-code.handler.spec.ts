import { InviteCode } from '@invite-codes/domain/invite-code';
import { DeleteCodeHandler } from '@invite-codes/application/commands/delete-code';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';

describe('DeleteCodeHandler', () => {
  it('deletes an available invite code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });
    await repository.save(inviteCode);
    const handler = new DeleteCodeHandler(repository);

    await handler.execute({ id: inviteCode.id });

    await expect(repository.findById(inviteCode.id)).resolves.toBeUndefined();
  });

  it('rejects a missing invite code', async () => {
    const handler = new DeleteCodeHandler(new InMemoryInviteCodeRepository());

    await expect(handler.execute({ id: 'non-existent' })).rejects.toThrow(
      'Invite code not found',
    );
  });

  it('rejects deleting a redeemed invite code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' }).redeem(
      'user-1',
    );
    await repository.save(inviteCode);
    const handler = new DeleteCodeHandler(repository);

    await expect(handler.execute({ id: inviteCode.id })).rejects.toThrow(
      'Cannot delete a code that has been used',
    );
  });
});
