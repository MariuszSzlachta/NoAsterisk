import { startOfDay, subDays, subMonths } from 'date-fns';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_PRESETS } from '#shared/ui/DateRangePicker/presets';

describe('DEFAULT_PRESETS', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 6, 20, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps the existing labels and returns the matching date windows', () => {
    const today = new Date(2026, 6, 20, 12);
    const ranges = DEFAULT_PRESETS.map((preset) => preset.range());

    expect(DEFAULT_PRESETS.map((preset) => preset.label)).toEqual([
      'Ostatni tydzień',
      'Ostatni miesiąc',
      'Ostatnie 3 miesiące',
    ]);
    expect(ranges).toEqual([
      {
        from: startOfDay(subDays(today, 7)),
        to: startOfDay(today),
      },
      {
        from: startOfDay(subMonths(today, 1)),
        to: startOfDay(today),
      },
      {
        from: startOfDay(subMonths(today, 3)),
        to: startOfDay(today),
      },
    ]);
  });
});
