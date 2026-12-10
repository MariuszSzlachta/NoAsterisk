import { describe, expect, it } from 'vitest';

import { validateDate } from '#features/transactions/model/create-transaction/validate-transaction/validate-date';

describe('validateDate', () => {
  it('requires a valid date no later than today', () => {
    const today = new Date().toISOString().slice(0, 10);

    expect(validateDate('')).toBe('Data jest wymagana');
    expect(validateDate('not-a-date')).toBe('Nieprawidłowa data');
    expect(validateDate(today)).toBeUndefined();
  });
});
