import { describe, expect, it } from 'vitest';

import { dualRootRotationPaths } from '#shared/api/vault-protocol/dual-root-rotation/constants';

describe('dualRootRotationPaths', () => {
  it('keeps prepare and finalize bound to their public API routes', () => {
    expect(dualRootRotationPaths).toEqual({
      prepare: '/users/me/vault/rotate/prepare',
      finalize: '/users/me/vault/rotate/finalize',
    });
  });
});
