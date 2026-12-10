import { describe, expect, it } from 'vitest';

import { vaultCheckpointQrSchema } from '#features/user-settings/model/vault-checkpoint-qr/vault-checkpoint-qr-schema';

describe('vaultCheckpointQrSchema', () => {
  it('accepts a versioned request with the required identifiers', () => {
    expect(
      vaultCheckpointQrSchema.safeParse({
        version: 1,
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        destinationDeviceId: 'device',
        challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
        kind: 'vault-checkpoint-request',
      }).success,
    ).toBe(true);
  });
});
