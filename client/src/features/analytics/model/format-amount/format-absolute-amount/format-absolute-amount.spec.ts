import { describe, expect, it } from 'vitest';

import { formatAbsoluteAmount } from '#features/analytics/model/format-amount/format-absolute-amount';

describe('formatAbsoluteAmount', () => {
  it('formats zero', () => {
    expect(formatAbsoluteAmount(0)).toBe('0,00 zł');
  });

  it('formats positive integer', () => {
    expect(formatAbsoluteAmount(1234).split(',')[0]).toHaveLength(5);
  });

  it('formats negative as absolute value', () => {
    expect(formatAbsoluteAmount(-500)).toBe('500,00 zł');
  });

  it('formats with 2 decimal places', () => {
    expect(formatAbsoluteAmount(99.9)).toBe('99,90 zł');
  });

  it('rounds to 2 decimal places', () => {
    expect(formatAbsoluteAmount(100.999)).toBe('101,00 zł');
  });

  it('formats large numbers with thousands separator', () => {
    const result = formatAbsoluteAmount(1234567.89);
    expect(result).toContain('zł');
    expect(result).toContain('234');
    expect(result).toContain('567');
  });
});
