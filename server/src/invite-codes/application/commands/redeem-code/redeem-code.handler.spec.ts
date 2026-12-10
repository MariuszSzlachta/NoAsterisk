import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { RedeemCodeHandler } from '@invite-codes/application/commands/redeem-code';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';

describe('RedeemCodeHandler', () => {
  it('redeems a valid invite code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });
    await repository.save(inviteCode);
    const handler = new RedeemCodeHandler(repository);

    await handler.execute({ code: inviteCode.code, userId: 'user-1' });

    await expect(repository.findByCode(inviteCode.code)).resolves.toMatchObject(
      {
        status: InviteCodeStatus.Used,
        usedBy: 'user-1',
      },
    );
  });

  it('rejects an unknown code', async () => {
    const handler = new RedeemCodeHandler(new InMemoryInviteCodeRepository());

    await expect(
      handler.execute({ code: 'NOTFOUND', userId: 'user-1' }),
    ).rejects.toThrow('Invalid invite code');
  });

  it('rejects an already redeemed code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' }).redeem(
      'user-1',
    );
    await repository.save(inviteCode);
    const handler = new RedeemCodeHandler(repository);

    await expect(
      handler.execute({ code: inviteCode.code, userId: 'user-2' }),
    ).rejects.toThrow('Invite code is not available');
  });

  it('rejects an expired invite code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const inviteCode = new InviteCode(
      'id-1',
      'EXPIRED1',
      'admin-1',
      InviteCodeStatus.Available,
      new Date('2019-01-01'),
      new Date('2020-01-01'),
      undefined,
      undefined,
    );
    await repository.save(inviteCode);
    const handler = new RedeemCodeHandler(repository);

    await expect(
      handler.execute({ code: inviteCode.code, userId: 'user-1' }),
    ).rejects.toThrow('Invite code has expired');
  });
});
