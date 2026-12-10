import { InviteCode } from '@invite-codes/domain/invite-code';
import { InviteCodeStatus } from '@invite-codes/domain/invite-code-status';
import { InviteCodeResponseMapper } from '@invite-codes/application/mappers/invite-code-response-mapper';

describe('InviteCodeResponseMapper', () => {
  it('maps a domain code to its response fields', () => {
    const createdAt = new Date('2025-01-02T03:04:05.000Z');
    const expiresAt = new Date('2030-01-02T03:04:05.000Z');
    const inviteCode = new InviteCode(
      'id-1',
      'ABCD1234',
      'admin-1',
      InviteCodeStatus.Available,
      createdAt,
      expiresAt,
      undefined,
      undefined,
    );

    expect(InviteCodeResponseMapper.toDto(inviteCode)).toEqual({
      id: 'id-1',
      code: 'ABCD1234',
      status: 'Available',
      createdAt: '2025-01-02T03:04:05.000Z',
      expiresAt: '2030-01-02T03:04:05.000Z',
      usedBy: null,
      usedAt: null,
    });
  });

  it('maps a readonly list of domain codes', () => {
    const inviteCode = InviteCode.create({ createdBy: 'admin-1' });

    expect(InviteCodeResponseMapper.toDtoList([inviteCode])).toEqual([
      InviteCodeResponseMapper.toDto(inviteCode),
    ]);
  });
});
