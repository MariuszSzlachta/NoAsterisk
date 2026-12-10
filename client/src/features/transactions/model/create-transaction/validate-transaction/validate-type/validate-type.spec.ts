import { describe, expect, it } from 'vitest';

import { validateType } from '#features/transactions/model/create-transaction/validate-transaction/validate-type';

describe('validateType', () => {
  it('accepts transaction types and rejects missing selections', () => {
    expect(validateType('income')).toBeUndefined();
    expect(validateType('expense')).toBeUndefined();
    expect(validateType('')).toBe('Wybierz typ transakcji');
  });
});
