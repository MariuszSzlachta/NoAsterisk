import { describe, expect, it } from 'vitest';

import { assertShare } from '#shared/adapters/vault-protocol/vault-protocol-utils/assert-share';

describe('assertShare', () => {
  it('accepts a 32-byte share', () => {
    expect(() => {
      assertShare(new Uint8Array(32), 'share');
    }).not.toThrow();
  });
});
