import { describe, expect, it } from 'vitest';

import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';

describe('fromBase64', () => {
  it('decodes valid base64 bytes within the byte limit', () => {
    expect([...fromBase64('AQID', 3)]).toEqual([1, 2, 3]);
  });
});
