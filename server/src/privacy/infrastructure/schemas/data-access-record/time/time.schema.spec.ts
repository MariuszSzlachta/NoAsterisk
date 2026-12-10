import { timeSchema } from '@privacy/infrastructure/schemas/data-access-record/time';

describe('timeSchema', () => {
  it('accepts an ISO datetime', () => {
    expect(timeSchema.safeParse('2026-12-10T12:00:00.000Z').success).toBe(true);
  });

  it('rejects a non-datetime value', () => {
    expect(timeSchema.safeParse('not-a-date').success).toBe(false);
  });
});
