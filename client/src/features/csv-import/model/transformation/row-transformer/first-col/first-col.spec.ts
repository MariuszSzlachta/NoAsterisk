import { describe, expect, it } from 'vitest';

import { firstCol } from '#features/csv-import/model/transformation/row-transformer/first-col';

describe('firstCol', () => {
  it('returns the first mapped source column', () => {
    expect(firstCol({ amount: ['Kwota', 'Wartość'] }, 'amount')).toBe('Kwota');
  });

  it('returns undefined when the field has no mapped columns', () => {
    expect(firstCol({ amount: [] }, 'amount')).toBeUndefined();
  });

  it('returns undefined when the field is absent from the mapping', () => {
    expect(firstCol({}, 'amount')).toBeUndefined();
  });
});
