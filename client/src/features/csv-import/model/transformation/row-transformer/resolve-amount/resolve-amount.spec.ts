import { describe, expect, it } from 'vitest';

import { resolveAmount } from '#features/csv-import/model/transformation/row-transformer/resolve-amount';

describe('resolveAmount', () => {
  it('uses the mapped amount column when present', () => {
    expect(
      resolveAmount({ Amount: '12,50' }, 'Amount', undefined, undefined, 'pl'),
    ).toBe(12.5);
  });

  it('returns credit as positive and debit as negative', () => {
    expect(
      resolveAmount(
        { Debit: '12,50', Credit: '0,00' },
        undefined,
        'Debit',
        'Credit',
        'pl',
      ),
    ).toBe(-12.5);
    expect(
      resolveAmount(
        { Debit: '0,00', Credit: '-8,00' },
        undefined,
        'Debit',
        'Credit',
        'pl',
      ),
    ).toBe(8);
  });

  it('returns null when no amount source is mapped', () => {
    expect(resolveAmount({}, undefined, undefined, undefined, 'en')).toBeNull();
  });
});
