import { describe, expect, it } from 'vitest';

import { parseVaultCheckpointQr } from '#features/user-settings/model/vault-checkpoint-qr/parse-vault-checkpoint-qr';

describe('parseVaultCheckpointQr', () => {
  it('parses a request QR into its validated object', () => {
    const text = JSON.stringify({
      version: 1,
      accountId: 'account',
      workspaceId: 'workspace',
      vaultId: 'vault',
      keyId: 'key',
      destinationDeviceId: 'device',
      challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
      kind: 'vault-checkpoint-request',
    });

    expect(parseVaultCheckpointQr(text)).toMatchObject({
      kind: 'vault-checkpoint-request',
      challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
    });
  });
});
