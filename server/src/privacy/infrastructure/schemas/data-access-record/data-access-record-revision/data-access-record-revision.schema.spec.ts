import { dataAccessRecordRevisionSchema } from '@privacy/infrastructure/schemas/data-access-record/data-access-record-revision';

describe('dataAccessRecordRevisionSchema', () => {
  it('accepts a full revision with a lowercase hexadecimal digest', () => {
    expect(
      dataAccessRecordRevisionSchema.safeParse({
        revision: 1,
        digest: 'a'.repeat(64),
        decision: { kind: 'Full' },
      }).success,
    ).toBe(true);
  });

  it('rejects invalid digest, revision and partial decision reason', () => {
    expect(
      dataAccessRecordRevisionSchema.safeParse({
        revision: 0,
        digest: 'A'.repeat(64),
        decision: { kind: 'Partial', reason: '' },
      }).success,
    ).toBe(false);
  });
});
