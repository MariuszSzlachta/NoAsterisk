import { describe, expect, it } from 'vitest';

import { toLocalDateStr } from '#features/analytics/model/date-range/to-local-date-string';

describe('toLocalDateStr', () => {
  it('formats the local year, month and day with zero padding', () => {
    expect(toLocalDateStr(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
