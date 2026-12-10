import { describe, expect, it } from 'vitest';

import { splitTransactionDescription } from '#features/transactions/model/transformers/split-transaction-description';

describe('splitTransactionDescription', () => {
  it.each([
    ['SHOP – Groceries', { merchant: 'SHOP', description: 'Groceries' }],
    ['REF/2026/06', { merchant: 'REF/2026/06', description: '' }],
    ['SHOP  ', { merchant: 'SHOP', description: '' }],
    ['– Details', { merchant: '– Details', description: 'Details' }],
    ['', { merchant: '', description: '' }],
  ])(
    'splits transaction title %j into merchant and description',
    (raw, expected) => {
      expect(splitTransactionDescription(raw)).toEqual(expected);
    },
  );
});
