import { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';

export const openRequestFixture = (): DataAccessRequest =>
  DataAccessRequest.open(
    {
      requesterRef: 'requester-record',
      subjectRef: 'subject-record',
      receivedAt: '2026-01-31T11:00:00.000Z',
      channel: 'PrivacyMailbox',
      scope: ['Mail'],
    },
    '2026-02-02T10:00:00.000Z',
  );
