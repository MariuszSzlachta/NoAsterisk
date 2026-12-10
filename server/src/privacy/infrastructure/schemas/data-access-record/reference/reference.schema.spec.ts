import { referenceSchema } from '@privacy/infrastructure/schemas/data-access-record/reference';

describe('referenceSchema', () => {
  it('accepts a non-empty reference', () => {
    expect(referenceSchema.safeParse('record-123').success).toBe(true);
  });

  it('rejects an empty reference', () => {
    expect(referenceSchema.safeParse('').success).toBe(false);
  });
});
