import { describe, expect, it } from 'vitest';

import { checksum } from '#shared/adapters/vault-protocol/recovery-code/checksum';
import { toHex } from '#shared/adapters/vault-protocol/recovery-code/to-hex';

describe('checksum', () => {
  it('returns the first four bytes of the SHA-256 digest', async () => {
    expect(toHex(await checksum(new Uint8Array(32)))).toBe('66687aad');
  });
});
