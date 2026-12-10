import { describe, expect, it } from 'vitest';

import { isErrorField } from '#features/transactions/ui/hooks/useTransactionForm/is-error-field';

describe('isErrorField', () => {
  it('identifies fields represented by form errors', () => {
    expect(isErrorField('title')).toBe(true);
    expect(isErrorField('amount')).toBe(true);
    expect(isErrorField('date')).toBe(true);
    expect(isErrorField('type')).toBe(true);
    expect(isErrorField('categoryId')).toBe(false);
  });
});
