import { describe, expect, it } from 'vitest';

import { getCalendarClassName } from '#shared/ui/Calendar/get-calendar-class-name';

describe('getCalendarClassName', () => {
  it('includes the custom class after the budget calendar class', () => {
    expect(getCalendarClassName('custom-calendar')).toBe(
      'budget-calendar custom-calendar',
    );
  });

  it('omits a missing custom class without trailing whitespace', () => {
    expect(getCalendarClassName(undefined)).toBe('budget-calendar');
  });
});
