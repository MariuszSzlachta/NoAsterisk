import { describe, expect, it } from 'vitest';

import { isValidDateString } from '#features/user-settings/model/vault-payload/is-vault-payload/is-valid-date-string';

describe('isValidDateString', () => {
  it('accepts a parseable ISO date string', () => {
    expect(isValidDateString('2026-01-01T00:00:00.000Z')).toBe(true);
  });

  it.each(['', 'not-a-date'])('rejects an invalid date string %j', (value) => {
    expect(isValidDateString(value)).toBe(false);
  });
});
