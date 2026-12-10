import { describe, expect, it } from 'vitest';

import { detectAmountLocale } from '#features/csv-import/model/parsing/amount-parser/detect-amount-locale';

describe('detectAmountLocale', () => {
  it('selects Polish formatting when samples use comma decimals', () => {
    expect(detectAmountLocale(['12,50', '3,25'])).toBe('pl');
  });

  it('selects English formatting when samples use dot decimals', () => {
    expect(detectAmountLocale(['12.50', '3.25'])).toBe('en');
  });

  it('defaults to Polish formatting when scores tie', () => {
    expect(detectAmountLocale(['12,50', '3.25'])).toBe('pl');
  });
});
