import { describe, expect, it } from 'vitest';

import { createFutureDatePredicate } from '#shared/ui/Calendar/create-future-date-predicate';

describe('createFutureDatePredicate', () => {
  it('matches dates after the supplied reference date', () => {
    const isFutureDate = createFutureDatePredicate(
      new Date('2026-01-01T00:00:00Z'),
    );

    expect(isFutureDate(new Date('2026-01-02T00:00:00Z'))).toBe(true);
    expect(isFutureDate(new Date('2026-01-01T00:00:00Z'))).toBe(false);
    expect(isFutureDate(new Date('2025-12-31T23:59:59Z'))).toBe(false);
  });
});
