import { describe, expect, it } from 'vitest';

import { createSignaturePayload } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-signature-payload';
import type { TrustedDeviceResponse } from '#shared/adapters/vault-protocol/trusted-device-enrollment/types';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

const RESPONSE: Omit<TrustedDeviceResponse, 'signature'> = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
  formatVersion: 1,
  kind: 'budgetflow/trusted-device-qr',
  requestId: 'request-1',
  oldEphemeralPublicKey: { kty: 'EC', crv: 'P-256', x: 'old-x', y: 'old-y' },
  signingPublicKey: { kty: 'EC', crv: 'P-256', x: 'sign-x', y: 'sign-y' },
  nonce: 'nonce',
  ciphertext: 'encrypted-vmk',
};

describe('createSignaturePayload', () => {
  it('includes the canonical authenticated header and ciphertext bytes', () => {
    const payload = createSignaturePayload(RESPONSE);

    expect(new TextDecoder().decode(payload)).toBe(
      vaultProtocolUtils.canonicalize({
        domain: 'budgetflow/trusted-device-qr/v1',
        formatVersion: RESPONSE.formatVersion,
        kind: RESPONSE.kind,
        requestId: RESPONSE.requestId,
        accountId: RESPONSE.accountId,
        workspaceId: RESPONSE.workspaceId,
        vaultId: RESPONSE.vaultId,
        keyId: RESPONSE.keyId,
        oldDeviceId: RESPONSE.oldDeviceId,
        newDeviceId: RESPONSE.newDeviceId,
        oldEphemeralPublicKey: RESPONSE.oldEphemeralPublicKey,
        signingPublicKey: RESPONSE.signingPublicKey,
        nonce: RESPONSE.nonce,
        ciphertext: RESPONSE.ciphertext,
      }),
    );
  });
});
