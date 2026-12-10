import { describe, expect, it } from 'vitest';

import { formatRange } from '#shared/ui/DateRangePicker/formatRange';

describe('formatRange', () => {
  it('returns no label when no start date is selected', () => {
    expect(formatRange(undefined)).toBeUndefined();
  });

  it('formats a partial range with only its start date', () => {
    expect(formatRange({ from: new Date(2026, 0, 15) })).toBe('15 sty 2026');
  });

  it('formats both ends of a complete range in Polish', () => {
    expect(
      formatRange({
        from: new Date(2026, 6, 1),
        to: new Date(2026, 6, 10),
      }),
    ).toBe('1 lip 2026 – 10 lip 2026');
  });
});
