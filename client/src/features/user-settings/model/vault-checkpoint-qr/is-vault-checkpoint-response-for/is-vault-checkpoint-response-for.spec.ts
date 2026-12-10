import { describe, expect, it } from 'vitest';

import { isVaultCheckpointResponseFor } from '#features/user-settings/model/vault-checkpoint-qr/is-vault-checkpoint-response-for';
import type {
  VaultCheckpointRequest,
  VaultCheckpointResponse,
} from '#features/user-settings/model/vault-checkpoint-qr/types';

const request: VaultCheckpointRequest = {
  version: 1,
  accountId: 'account',
  workspaceId: 'workspace',
  vaultId: 'vault',
  keyId: 'key',
  destinationDeviceId: 'device',
  challenge: '65cb9d62-2ffe-4f4a-af09-83216954cbd0',
  kind: 'vault-checkpoint-request',
};

const response: VaultCheckpointResponse = {
  ...request,
  kind: 'vault-checkpoint-response',
  revision: 1,
  envelopeHash: `${'A'.repeat(43)}=`,
};

describe('isVaultCheckpointResponseFor', () => {
  it('requires all challenge and destination fields to match', () => {
    expect(isVaultCheckpointResponseFor(response, request)).toBe(true);
    expect(
      isVaultCheckpointResponseFor(
        { ...response, destinationDeviceId: 'other-device' },
        request,
      ),
    ).toBe(false);
  });
});
