import { describe, expect, it } from 'vitest';

import { maskIban } from '#features/csv-import/model/anonymization/masker/mask-iban';

describe('maskIban', () => {
  it('removes separators and exposes only the first and last four characters', () => {
    expect(maskIban('PL12 0000 0000 0000')).toBe('PL12 •••• •••• 0000');
  });

  it('removes a leading quote used by some CSV exports', () => {
    expect(maskIban("'PL12 0000 0000 0000")).toBe('PL12 •••• •••• 0000');
  });
});
