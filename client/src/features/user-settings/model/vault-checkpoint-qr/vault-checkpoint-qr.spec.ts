import { describe, expect, it } from 'vitest';

import {
  isVaultCheckpointResponseFor,
  parseVaultCheckpointQr,
  VAULT_CHECKPOINT_MAX_BYTES,
  type VaultCheckpointRequest,
  type VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr';

const request: VaultCheckpointRequest = {
  kind: 'vault-checkpoint-request',
  version: 1,
  accountId: 'account',
  workspaceId: 'workspace',
  vaultId: 'vault',
  keyId: 'key',
  destinationDeviceId: 'destination',
  challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
};
const response: VaultCheckpointResponse = {
  ...request,
  kind: 'vault-checkpoint-response',
  revision: 3,
  envelopeHash: `${'A'.repeat(43)}=`,
};

describe('vault checkpoint QR', () => {
  it('reads both message types and binds the response to the challenge and destination', () => {
    expect(parseVaultCheckpointQr(JSON.stringify(request))).toEqual(request);
    expect(parseVaultCheckpointQr(JSON.stringify(response))).toEqual(response);
    expect(isVaultCheckpointResponseFor(response, request)).toBe(true);
    expect(
      isVaultCheckpointResponseFor(
        { ...response, keyId: 'other-key' },
        request,
      ),
    ).toBe(false);
    expect(
      isVaultCheckpointResponseFor(
        { ...response, challenge: crypto.randomUUID() },
        request,
      ),
    ).toBe(false);
    expect(
      isVaultCheckpointResponseFor(
        { ...response, destinationDeviceId: 'other-device' },
        request,
      ),
    ).toBe(false);
  });

  it('rejects unknown versions and fields, invalid hashes and oversized UTF-8 input', () => {
    expect(() =>
      parseVaultCheckpointQr(JSON.stringify({ ...request, version: 2 })),
    ).toThrow('Invalid input');
    expect(() =>
      parseVaultCheckpointQr(JSON.stringify({ ...request, extra: true })),
    ).toThrow('Unrecognized key');
    expect(() =>
      parseVaultCheckpointQr(
        JSON.stringify({ ...response, envelopeHash: `${'B'.repeat(43)}=` }),
      ),
    ).toThrow('Invalid string');
    expect(() =>
      parseVaultCheckpointQr('é'.repeat(VAULT_CHECKPOINT_MAX_BYTES)),
    ).toThrow('too large');
  });
});
