import { describe, expect, it } from 'vitest';

import { toBuffer } from '#shared/adapters/webauthn/passkey-prf/to-buffer';

describe('toBuffer', () => {
  it('copies the supplied bytes into an ArrayBuffer', () => {
    const bytes = new Uint8Array([3, 5, 8]);
    const buffer = toBuffer(bytes);

    expect(buffer).toBeInstanceOf(ArrayBuffer);
    expect(Array.from(new Uint8Array(buffer))).toEqual([3, 5, 8]);
  });
});
