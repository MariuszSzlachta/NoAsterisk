import { containsMatch } from '#model/rules/auto-categorize/contains-match';
import { describe, expect, it } from 'vitest';

describe('containsMatch', () => {
  it('matches a case-insensitive substring', () => {
    expect(containsMatch('Biedronka Warszawa', 'biedronka')).toBe(true);
  });

  it('returns false when the keyword is absent', () => {
    expect(containsMatch('Biedronka Warszawa', 'Lidl')).toBe(false);
  });
});
