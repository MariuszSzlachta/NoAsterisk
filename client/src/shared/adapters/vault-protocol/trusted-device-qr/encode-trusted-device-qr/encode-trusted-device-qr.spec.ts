import { describe, expect, it } from 'vitest';

import type { TrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { encodeTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/encode-trusted-device-qr';

const REQUEST: TrustedDeviceRequest = {
  kind: 'budgetflow/trusted-device-qr',
  formatVersion: 1,
  accountId: 'account-a',
  workspaceId: 'workspace-a',
  vaultId: 'vault-a',
  keyId: 'key-a',
  oldDeviceId: 'device-old',
  newDeviceId: 'device-new',
  requestId: 'request-a',
  newEphemeralPublicKey: { kty: 'EC', crv: 'P-256', x: 'x', y: 'y' },
};

describe('encodeTrustedDeviceQr', () => {
  it('serializes the approved transfer request as JSON', () => {
    expect(encodeTrustedDeviceQr(REQUEST)).toBe(JSON.stringify(REQUEST));
  });

  it('rejects a payload above the protocol byte limit', () => {
    expect(() =>
      encodeTrustedDeviceQr({ ...REQUEST, requestId: 'x'.repeat(32_769) }),
    ).toThrow('Trusted-device QR payload exceeds protocol limit');
  });
});
