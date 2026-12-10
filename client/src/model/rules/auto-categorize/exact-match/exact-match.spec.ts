import { exactMatch } from '#model/rules/auto-categorize/exact-match';
import { describe, expect, it } from 'vitest';

describe('exactMatch', () => {
  it('matches the complete description without case sensitivity', () => {
    expect(exactMatch('Biedronka Warszawa', 'BIEDRONKA WARSZAWA')).toBe(true);
  });

  it('does not match a substring', () => {
    expect(exactMatch('Biedronka Warszawa', 'Biedronka')).toBe(false);
  });
});
