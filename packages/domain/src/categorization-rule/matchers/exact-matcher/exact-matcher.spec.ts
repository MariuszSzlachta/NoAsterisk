import { describe, it, expect } from 'vitest';
import { ExactMatcher } from '#domain/categorization-rule/matchers/exact-matcher';
describe('ExactMatcher', () => {
  const matcher = new ExactMatcher();

  it.each<[string, string, boolean]>([
    ['Netflix', 'netflix', true],
    ['NETFLIX', 'Netflix', true],
    ['netflix', 'netflix', true],
    ['Netflix subscription', 'Netflix', false],
    ['My Netflix', 'Netflix', false],
    ['', '', false],
  ])('matches("%s", "%s") = %s', (description, keyword, expected) => {
    expect(matcher.matches(description, keyword)).toBe(expected);
  });
});
