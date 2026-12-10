import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('openRequestFixture', () => {
  it('creates a new request with deterministic privacy intake details', () => {
    const request = openRequestFixture();

    expect(request.record).toMatchObject({
      requesterRef: 'requester-record',
      subjectRef: 'subject-record',
      receivedAt: '2026-01-31T11:00:00.000Z',
      openedAt: '2026-02-02T10:00:00.000Z',
      channel: 'PrivacyMailbox',
      scope: ['Mail'],
      state: 'Received',
      version: 1,
      assessments: [],
    });
  });
});
