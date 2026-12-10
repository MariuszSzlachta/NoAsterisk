import { describe, expect, it } from 'vitest';

import type { TrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { parseTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/parse-trusted-device-qr';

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

describe('parseTrustedDeviceQr', () => {
  it('accepts versioned trusted-device QR objects', () => {
    expect(parseTrustedDeviceQr(JSON.stringify(REQUEST))).toEqual(REQUEST);
  });

  it('rejects a different QR protocol tag', () => {
    expect(() =>
      parseTrustedDeviceQr(
        JSON.stringify({ ...REQUEST, kind: 'unexpected-protocol' }),
      ),
    ).toThrow('Invalid trusted-device QR payload');
  });
});
