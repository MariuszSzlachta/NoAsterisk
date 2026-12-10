import { describe, expect, it } from 'vitest';

import { isRecord } from '#shared/adapters/vault-protocol/vault-protocol-utils/is-record';

describe('isRecord', () => {
  it('accepts non-array objects and excludes null and arrays', () => {
    expect(isRecord({ field: 'value' })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
  });
});
