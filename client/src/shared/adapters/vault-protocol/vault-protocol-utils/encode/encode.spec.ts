import { describe, expect, it } from 'vitest';

import { encode } from '#shared/adapters/vault-protocol/vault-protocol-utils/encode';

describe('encode', () => {
  it('encodes UTF-8 strings', () => {
    expect([...encode('✓')]).toEqual([226, 156, 147]);
  });
});
