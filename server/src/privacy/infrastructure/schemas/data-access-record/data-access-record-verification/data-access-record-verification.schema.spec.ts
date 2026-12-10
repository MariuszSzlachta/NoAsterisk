import { dataAccessRecordVerificationSchema } from '@privacy/infrastructure/schemas/data-access-record/data-access-record-verification';

describe('dataAccessRecordVerificationSchema', () => {
  it('accepts verified and unconfirmed evidence variants', () => {
    expect(
      dataAccessRecordVerificationSchema.safeParse({
        kind: 'Verified',
        method: 'account-email',
        evidenceRef: 'evidence-1',
        recipientRef: 'recipient-1',
        accountId: '00000000-0000-4000-8000-000000000001',
      }).success,
    ).toBe(true);
    expect(
      dataAccessRecordVerificationSchema.safeParse({
        kind: 'Unconfirmed',
        method: 'operator-review',
        evidenceRef: 'evidence-2',
        recipientRef: 'recipient-2',
      }).success,
    ).toBe(true);
  });

  it('rejects evidence without a valid verification method', () => {
    expect(
      dataAccessRecordVerificationSchema.safeParse({
        kind: 'Unconfirmed',
        method: '',
        evidenceRef: 'evidence-2',
        recipientRef: 'recipient-2',
      }).success,
    ).toBe(false);
  });
});
