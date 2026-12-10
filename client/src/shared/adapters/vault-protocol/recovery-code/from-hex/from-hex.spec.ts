import { describe, expect, it } from 'vitest';

import { fromHex } from '#shared/adapters/vault-protocol/recovery-code/from-hex';

describe('fromHex', () => {
  it('decodes pairs of hexadecimal digits into bytes', () => {
    expect(Array.from(fromHex('000f10ff'))).toEqual([0, 15, 16, 255]);
  });

  it.each(['0', '0g'])('rejects invalid byte encoding %s', (value) => {
    expect(() => fromHex(value)).toThrow('Invalid recovery code');
  });
});
