import { describe, expect, it } from 'vitest';

import { copyBytesToArrayBuffer } from '#shared/adapters/vault-protocol/trusted-device-enrollment/copy-bytes-to-array-buffer';

describe('copyBytesToArrayBuffer', () => {
  it('copies the input bytes into an ArrayBuffer with the same contents', () => {
    const input = new Uint8Array([1, 2, 3]);

    const buffer = copyBytesToArrayBuffer(input);

    expect([...new Uint8Array(buffer)]).toEqual([1, 2, 3]);
    expect(buffer).not.toBe(input.buffer);
  });
});
