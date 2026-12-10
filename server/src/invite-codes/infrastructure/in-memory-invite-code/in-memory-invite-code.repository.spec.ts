import { InviteCode } from '@invite-codes/domain/invite-code';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';

describe('InMemoryInviteCodeRepository', () => {
  it('saves and retrieves invite codes by ID and code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });

    await repository.save(inviteCode);

    await expect(repository.findById(inviteCode.id)).resolves.toBe(inviteCode);
    await expect(repository.findByCode(inviteCode.code)).resolves.toBe(
      inviteCode,
    );
  });

  it('returns all saved invite codes', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });
    await repository.save(inviteCode);

    await expect(repository.findAll()).resolves.toEqual([inviteCode]);
  });

  it('deletes an invite code by ID', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });
    await repository.save(inviteCode);

    await repository.delete(inviteCode.id);

    await expect(repository.findById(inviteCode.id)).resolves.toBeUndefined();
    await expect(
      repository.findByCode(inviteCode.code),
    ).resolves.toBeUndefined();
    await expect(repository.findAll()).resolves.toEqual([]);
  });
});
