import { describe, expect, it } from 'vitest';

import { createDemoTransactionForms } from '#features/admin/model/createDemoTransactionForms';

describe('createDemoTransactionForms', () => {
  it.each([
    [2024, 2, '2024-02-01', '2024-02-29'],
    [2025, 2, '2025-02-01', '2025-02-28'],
    [2026, 4, '2026-04-01', '2026-04-30'],
    [2026, 12, '2026-12-01', '2026-12-31'],
  ])('spans the calendar month %i/%i', (year, month, firstDate, lastDate) => {
    const rows = createDemoTransactionForms({ year, month, count: 300 });

    expect(rows).toHaveLength(300);
    expect(rows[0]?.date).toBe(firstDate);
    expect(rows.at(-1)?.date).toBe(lastDate);
    expect(
      rows.every(({ date }) => date >= firstDate && date <= lastDate),
    ).toBe(true);
  });

  it('maps the signs of sample amounts to income and expense', () => {
    const rows = createDemoTransactionForms({
      year: 2026,
      month: 11,
      count: 300,
    });

    expect(rows.filter(({ type }) => type === 'income').length).toBeGreaterThan(
      0,
    );
    expect(
      rows.filter(({ type }) => type === 'expense').length,
    ).toBeGreaterThan(0);
    expect(
      rows.every(
        ({ amount, type }) =>
          type === (Number(amount) < 0 ? 'expense' : 'income'),
      ),
    ).toBe(true);
  });

  it('uses the first day when creating one transaction', () => {
    expect(
      createDemoTransactionForms({ year: 2026, month: 11, count: 1 }),
    ).toEqual([expect.objectContaining({ date: '2026-11-01' })]);
  });
});
