import { describe, expect, it } from 'vitest';

import { isOptionalString } from '#shared/lib/record-guards/is-optional-string';

describe('isOptionalString', () => {
  it('accepts a missing or string property and rejects other values', () => {
    expect(isOptionalString({}, 'note')).toBe(true);
    expect(isOptionalString({ note: '' }, 'note')).toBe(true);
    expect(isOptionalString({ note: null }, 'note')).toBe(false);
  });
});
