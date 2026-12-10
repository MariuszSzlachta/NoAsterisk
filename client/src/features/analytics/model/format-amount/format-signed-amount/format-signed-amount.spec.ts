import { describe, expect, it } from 'vitest';

import { formatSignedAmount } from '#features/analytics/model/format-amount/format-signed-amount';

describe('formatSignedAmount', () => {
  it('formats zero', () => {
    expect(formatSignedAmount(0)).toBe('0,00 zł');
  });

  it('preserves positive value', () => {
    expect(formatSignedAmount(1234).split(',')[0]).toHaveLength(5);
  });

  it('preserves negative sign', () => {
    const result = formatSignedAmount(-500);
    expect(result).toContain('500');
    expect(result).toContain('zł');
    expect(result.startsWith('-')).toBe(true);
  });

  it('formats with 2 decimal places', () => {
    expect(formatSignedAmount(99.9)).toBe('99,90 zł');
  });

  it('preserves negative sign for large numbers', () => {
    const result = formatSignedAmount(-8500);
    expect(result).toContain('zł');
    expect(result).toContain('500');
    expect(result.startsWith('-')).toBe(true);
  });
});
