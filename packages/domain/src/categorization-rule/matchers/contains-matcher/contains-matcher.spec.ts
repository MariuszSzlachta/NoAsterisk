import { describe, it, expect } from 'vitest';
import { ContainsMatcher } from '#domain/categorization-rule/matchers/contains-matcher';
describe('ContainsMatcher', () => {
  const matcher = new ContainsMatcher();

  it.each<[string, string, boolean]>([
    ['Zakupy BIEDRONKA ul. Kwiatowa', 'biedronka', true],
    ['BIEDRONKA', 'biedronka', true],
    ['biedronka', 'BIEDRONKA', true],
    ['Zakupy LIDL', 'biedronka', false],
    ['', 'biedronka', false],
    ['BIEDRONKA', '', false],
  ])('matches("%s", "%s") = %s', (description, keyword, expected) => {
    expect(matcher.matches(description, keyword)).toBe(expected);
  });
});
