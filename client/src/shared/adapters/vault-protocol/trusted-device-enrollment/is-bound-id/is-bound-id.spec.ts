import { describe, expect, it } from 'vitest';

import { isBoundId } from '#shared/adapters/vault-protocol/trusted-device-enrollment/is-bound-id';

describe('isBoundId', () => {
  it('accepts a non-empty ID up to the protocol length limit', () => {
    expect(isBoundId('device-1')).toBe(true);
    expect(isBoundId('x'.repeat(128))).toBe(true);
  });
});
