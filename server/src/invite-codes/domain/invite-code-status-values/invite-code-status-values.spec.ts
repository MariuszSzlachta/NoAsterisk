import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { inviteCodeStatusValues } from '@invite-codes/domain/invite-code-status-values';

describe('inviteCodeStatusValues', () => {
  it('contains every persisted invite code status', () => {
    expect(inviteCodeStatusValues).toEqual(Object.values(InviteCodeStatus));
  });
});
