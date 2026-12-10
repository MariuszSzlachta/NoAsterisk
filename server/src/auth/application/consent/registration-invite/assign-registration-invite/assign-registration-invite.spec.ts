import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';
import { assignRegistrationInvite } from '@auth/application/consent/registration-invite/assign-registration-invite';

describe('assignRegistrationInvite', () => {
  it('assigns the created user while preserving the redeemed state', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'superuser-1' }).redeem(
      'pending',
    );
    await repository.save(inviteCode);

    await assignRegistrationInvite(inviteCode.id, 'user-1', repository);
    const assigned = await repository.findById(inviteCode.id);

    expect(assigned?.usedBy).toBe('user-1');
    expect(assigned?.status).toBe(InviteCodeStatus.Used);
  });

  it('does nothing when the claimed code no longer exists', async () => {
    const repository = new InMemoryInviteCodeRepository();

    await expect(
      assignRegistrationInvite('missing-code-id', 'user-1', repository),
    ).resolves.toBeUndefined();
    expect(await repository.findById('missing-code-id')).toBeUndefined();
  });
});
