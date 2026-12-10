import { describe, expect, it } from 'vitest';

import { encodeUtf8 } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-utf8';

describe('encodeUtf8', () => {
  it('encodes unicode text as UTF-8 bytes', () => {
    const encoded = encodeUtf8('żółć');

    expect(new TextDecoder().decode(encoded)).toBe('żółć');
  });
});
