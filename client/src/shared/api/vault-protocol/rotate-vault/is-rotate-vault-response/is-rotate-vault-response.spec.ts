import { describe, expect, it } from 'vitest';

import { isRotateVaultResponse } from '#shared/api/vault-protocol/rotate-vault/is-rotate-vault-response';

describe('isRotateVaultResponse', () => {
  it('accepts a complete rotation response', () => {
    expect(
      isRotateVaultResponse({
        status: 'rotated',
        keyId: 'key-2',
        revokedDeviceCount: 0,
      }),
    ).toBe(true);
  });

  it.each([
    undefined,
    { status: 'pending', keyId: 'key-2', revokedDeviceCount: 0 },
    { status: 'rotated', keyId: '', revokedDeviceCount: 0 },
    { status: 'rotated', keyId: 'key-2', revokedDeviceCount: -1 },
    { status: 'rotated', keyId: 'key-2', revokedDeviceCount: 0.5 },
  ])('rejects invalid rotation response %#', (response) => {
    expect(isRotateVaultResponse(response)).toBe(false);
  });
});
