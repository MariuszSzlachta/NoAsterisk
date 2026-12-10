import { describe, expect, it } from 'vitest';

import { createResponseHeader } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-response-header';
import type { TrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';

const RESPONSE: Omit<TrustedDeviceResponse, 'ciphertext' | 'signature'> = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
  formatVersion: 1,
  kind: 'budgetflow/trusted-device-qr',
  requestId: 'request-1',
  oldEphemeralPublicKey: { kty: 'EC', crv: 'P-256', x: 'x', y: 'y' },
  signingPublicKey: { kty: 'EC', crv: 'P-256', x: 'x', y: 'y' },
  nonce: 'nonce',
};

describe('createResponseHeader', () => {
  it('binds the protocol domain and response context in the authenticated header', () => {
    const header = createResponseHeader(RESPONSE);

    expect(header).toMatchObject({
      domain: 'budgetflow/trusted-device-qr/v1',
      requestId: RESPONSE.requestId,
      accountId: RESPONSE.accountId,
      oldDeviceId: RESPONSE.oldDeviceId,
      newDeviceId: RESPONSE.newDeviceId,
    });
    expect(header).not.toHaveProperty('ciphertext');
  });
});
