import { isMatcherType } from '#model/rules/is-matcher-type';
import { describe, expect, it } from 'vitest';

describe('isMatcherType', () => {
  it('accepts each supported matcher', () => {
    expect(isMatcherType('Contains')).toBe(true);
    expect(isMatcherType('Exact')).toBe(true);
  });

  it('rejects unsupported matcher names', () => {
    expect(isMatcherType('Unknown')).toBe(false);
  });
});
