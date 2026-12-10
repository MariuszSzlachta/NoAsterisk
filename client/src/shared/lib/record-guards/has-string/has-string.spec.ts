import { describe, expect, it } from 'vitest';

import { hasString } from '#shared/lib/record-guards/has-string';

describe('hasString', () => {
  it('accepts a string property and rejects other property values', () => {
    expect(hasString({ name: '' }, 'name')).toBe(true);
    expect(hasString({ name: 1 }, 'name')).toBe(false);
    expect(hasString({}, 'name')).toBe(false);
    expect(hasString({ name: null }, 'name')).toBe(false);
  });
});
