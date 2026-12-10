import { dataAccessRecordSchema } from '@privacy/infrastructure/schemas/data-access-record';

describe('dataAccessRecordSchema', () => {
  it('accepts a complete data access record with its optional evidence', () => {
    expect(
      dataAccessRecordSchema.safeParse({
        id: '00000000-0000-4000-8000-000000000001',
        openedAt: '2026-12-10T12:00:00.000Z',
        receivedAt: '2026-12-10T12:00:00.000Z',
        subjectRef: 'subject-1',
        requesterRef: 'requester-1',
        version: 1,
        channel: 'PrivacyMailbox',
        scope: ['Account', 'Vault'],
        state: 'Delivered',
        verification: {
          kind: 'Verified',
          method: 'account-email',
          evidenceRef: 'verification-1',
          recipientRef: 'recipient-1',
          accountId: '00000000-0000-4000-8000-000000000002',
        },
        assessments: [
          {
            source: 'Account',
            outcome: 'Found',
            checkedAt: '2026-12-10T12:00:00.000Z',
            searchedFrom: '2026-12-01T00:00:00.000Z',
            searchedThrough: '2026-12-10T12:00:00.000Z',
            evidenceRef: 'assessment-1',
          },
        ],
        extension: {
          months: 1,
          reason: 'complex request',
          notifiedAt: '2026-12-10T12:00:00.000Z',
          evidenceRef: 'extension-1',
        },
        draft: {
          revision: 1,
          digest: 'a'.repeat(64),
          decision: { kind: 'Full' },
        },
        approval: {
          package: {
            revision: 1,
            digest: 'b'.repeat(64),
            decision: { kind: 'Partial', reason: 'some records excluded' },
          },
          operatorId: '00000000-0000-4000-8000-000000000003',
          at: '2026-12-10T12:00:00.000Z',
        },
        delivery: {
          revision: 1,
          recipientRef: 'recipient-1',
          at: '2026-12-10T12:00:00.000Z',
          evidenceRef: 'delivery-1',
        },
        closedAt: '2026-12-10T12:00:00.000Z',
      }).success,
    ).toBe(true);
  });

  it('rejects records without a scope or with invalid identifiers', () => {
    expect(
      dataAccessRecordSchema.safeParse({
        id: 'not-a-uuid',
        openedAt: '2026-12-10T12:00:00.000Z',
        receivedAt: '2026-12-10T12:00:00.000Z',
        subjectRef: 'subject-1',
        requesterRef: 'requester-1',
        version: 1,
        channel: 'PrivacyMailbox',
        scope: [],
        state: 'Received',
        assessments: [],
      }).success,
    ).toBe(false);
  });
});
