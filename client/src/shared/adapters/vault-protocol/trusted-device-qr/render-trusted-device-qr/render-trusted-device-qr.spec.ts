import { describe, expect, it } from 'vitest';

import type { TrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment';
import { renderTrustedDeviceQr } from '#shared/adapters/vault-protocol/trusted-device-qr/render-trusted-device-qr';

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

describe('renderTrustedDeviceQr', () => {
  it('renders the encoded request as an SVG QR code', async () => {
    await expect(renderTrustedDeviceQr(REQUEST)).resolves.toContain('<svg');
  });
});
