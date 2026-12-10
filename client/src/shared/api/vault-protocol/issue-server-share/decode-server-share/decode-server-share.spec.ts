import { describe, expect, it } from 'vitest';

import { decodeServerShare } from '#shared/api/vault-protocol/issue-server-share/decode-server-share';

describe('decodeServerShare', () => {
  it('decodes an exact 32-byte server share', () => {
    const encoded = btoa(String.fromCharCode(...new Uint8Array(32).fill(7)));

    expect(decodeServerShare(encoded)).toEqual(new Uint8Array(32).fill(7));
  });

  it.each(['invalid', btoa('short')])(
    'rejects malformed or wrong-size data',
    (encoded) => {
      expect(() => decodeServerShare(encoded)).toThrow(
        'Invalid ServerShare response',
      );
    },
  );
});
