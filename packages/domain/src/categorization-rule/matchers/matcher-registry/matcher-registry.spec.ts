import { describe, it, expect } from 'vitest';
import { MATCHERS } from '#domain/categorization-rule/matchers/matcher-registry';
import { MatcherType } from '#domain/categorization-rule/matcher-type.enum';
describe('matcher registry', () => {
  it('dispatches partial and exact descriptions to their own matching strategies', () => {
    expect(
      MATCHERS[MatcherType.Contains].matches('Coffee shop', 'COFFEE'),
    ).toBe(true);
    expect(MATCHERS[MatcherType.Exact].matches('Coffee shop', 'COFFEE')).toBe(
      false,
    );
    expect(MATCHERS[MatcherType.Exact].matches('coffee', 'COFFEE')).toBe(true);
  });
});
