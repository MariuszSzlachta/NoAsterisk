import { describe, expect, it } from 'vitest';

import { validateTitle } from '#features/transactions/model/create-transaction/validate-transaction/validate-title';

describe('validateTitle', () => {
  it('requires non-whitespace content and enforces the maximum trimmed length', () => {
    expect(validateTitle('  ')).toBe('Tytuł jest wymagany');
    expect(validateTitle('x'.repeat(200))).toBeUndefined();
    expect(validateTitle('x'.repeat(201))).toBe('Maksymalnie 200 znaków');
  });
});
