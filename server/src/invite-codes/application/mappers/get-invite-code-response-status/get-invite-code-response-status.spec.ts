import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { getInviteCodeResponseStatus } from '@invite-codes/application/mappers/get-invite-code-response-status';

describe('getInviteCodeResponseStatus', () => {
  it('displays an available code with a past expiry as expired', () => {
    const inviteCode = new InviteCode(
      'id-1',
      'ABCD1234',
      'admin-1',
      InviteCodeStatus.Available,
      new Date('2020-01-01'),
      new Date('2021-01-01'),
      undefined,
      undefined,
    );

    expect(getInviteCodeResponseStatus(inviteCode)).toBe('Expired');
  });

  it('maps other domain statuses to the response status', () => {
    const available = InviteCode.create({ createdBy: 'admin-1' });
    const used = available.redeem('user-1');
    const expired = new InviteCode(
      'id-2',
      'EFGH5678',
      'admin-1',
      InviteCodeStatus.Expired,
      new Date('2020-01-01'),
      undefined,
      undefined,
      undefined,
    );

    expect(getInviteCodeResponseStatus(available)).toBe('Available');
    expect(getInviteCodeResponseStatus(used)).toBe('Used');
    expect(getInviteCodeResponseStatus(expired)).toBe('Expired');
  });
});
