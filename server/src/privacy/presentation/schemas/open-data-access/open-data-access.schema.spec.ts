import { openDataAccessSchema } from '@privacy/presentation/schemas/open-data-access';

describe('openDataAccessSchema', () => {
  it('accepts a scoped request with a valid ISO timestamp and references', () => {
    expect(
      openDataAccessSchema.safeParse({
        receivedAt: '2026-02-02T10:00:00.000Z',
        channel: 'PrivacyMailbox',
        subjectRef: 'subject-1',
        requesterRef: 'requester-1',
        scope: ['Account', 'Mail'],
      }).success,
    ).toBe(true);
  });

  it('rejects empty scope and additional request fields', () => {
    expect(
      openDataAccessSchema.safeParse({
        receivedAt: '2026-02-02T10:00:00.000Z',
        channel: 'PrivacyMailbox',
        subjectRef: 'subject-1',
        requesterRef: 'requester-1',
        scope: [],
      }).success,
    ).toBe(false);
    expect(
      openDataAccessSchema.safeParse({
        receivedAt: '2026-02-02T10:00:00.000Z',
        channel: 'PrivacyMailbox',
        subjectRef: 'subject-1',
        requesterRef: 'requester-1',
        scope: ['Account'],
        extra: 'not-allowed',
      }).success,
    ).toBe(false);
  });
});
