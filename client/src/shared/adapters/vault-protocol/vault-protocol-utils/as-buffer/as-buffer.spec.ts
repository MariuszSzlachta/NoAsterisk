import { describe, expect, it } from 'vitest';

import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';

describe('asBuffer', () => {
  it('copies bytes into a standalone ArrayBuffer', () => {
    const input = new Uint8Array([1, 2]);
    const buffer = asBuffer(input);
    expect(buffer).not.toBe(input.buffer);
    expect([...new Uint8Array(buffer)]).toEqual([1, 2]);
  });
});
