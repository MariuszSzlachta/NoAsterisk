import { addCalendarMonths } from '@privacy/domain/dates/add-calendar-months';

describe('addCalendarMonths', () => {
  it('clamps a month-end date to the final day of a shorter month', () => {
    expect(addCalendarMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addCalendarMonths('2024-01-31', 1)).toBe('2024-02-29');
  });

  it('supports positive and negative calendar-month offsets', () => {
    expect(addCalendarMonths('2026-06-15', 2)).toBe('2026-08-15');
    expect(addCalendarMonths('2026-01-15', -1)).toBe('2025-12-15');
  });
});
