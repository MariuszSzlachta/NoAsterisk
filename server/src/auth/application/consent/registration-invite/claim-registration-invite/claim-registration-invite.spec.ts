import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';
import { claimRegistrationInvite } from '@auth/application/consent/registration-invite/claim-registration-invite';

describe('claimRegistrationInvite', () => {
  it('redeems an available code for the pending registration and returns its id', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'superuser-1' });
    await repository.save(inviteCode);

    const codeId = await claimRegistrationInvite(inviteCode.code, repository);
    const redeemed = await repository.findById(inviteCode.id);

    expect(codeId).toBe(inviteCode.id);
    expect(redeemed?.status).toBe(InviteCodeStatus.Used);
    expect(redeemed?.usedBy).toBe('pending');
  });

  it('rejects a code that does not exist', async () => {
    const repository = new InMemoryInviteCodeRepository();

    await expect(
      claimRegistrationInvite('missing-code', repository),
    ).rejects.toThrow('Invalid invite code');
  });

  it('rejects a code that is already used', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'superuser-1' });
    await repository.save(inviteCode.redeem('existing-user'));

    await expect(
      claimRegistrationInvite(inviteCode.code, repository),
    ).rejects.toThrow('Invalid invite code');
  });
});
