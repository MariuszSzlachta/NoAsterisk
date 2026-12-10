import { describe, expect, it } from 'vitest';

import { utf8Encoder } from '#shared/adapters/persistence/crypto/utf8-encoder';

describe('utf8Encoder', () => {
  it('encodes Unicode text as UTF-8 bytes', () => {
    const encoded = utf8Encoder.encode('Żółć');

    expect(new TextDecoder().decode(encoded)).toBe('Żółć');
  });
});
