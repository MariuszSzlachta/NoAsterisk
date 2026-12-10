import { describe, expect, it } from 'vitest';

import { decode } from '#shared/adapters/vault-protocol/vault-protocol-utils/decode';

describe('decode', () => {
  it('decodes UTF-8 bytes', () => {
    expect(decode(new TextEncoder().encode('snapshot ✓'))).toBe('snapshot ✓');
  });
});
