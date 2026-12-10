import { describe, expect, it } from 'vitest';

import { hasErrors } from '#features/transactions/model/create-transaction/has-errors';

describe('hasErrors', () => {
  it('distinguishes empty validation results from errors', () => {
    expect(hasErrors({})).toBe(false);
    expect(hasErrors({ title: 'Tytuł jest wymagany' })).toBe(true);
  });
});
