import { describe, expect, it } from 'vitest';

import { createTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-request';
import { vaultProtocolUtils } from '#shared/adapters/vault-protocol/vault-protocol-utils';

const CONTEXT = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('createTrustedDeviceRequest', () => {
  it('creates a bounded request with an in-memory non-extractable private key', async () => {
    const result = await createTrustedDeviceRequest(CONTEXT);

    expect(result.request).toMatchObject({
      accountId: CONTEXT.accountId,
      workspaceId: CONTEXT.workspaceId,
      vaultId: CONTEXT.vaultId,
      keyId: CONTEXT.keyId,
      oldDeviceId: CONTEXT.oldDeviceId,
      newDeviceId: CONTEXT.newDeviceId,
      formatVersion: 1,
      kind: 'budgetflow/trusted-device-qr',
    });
    expect(
      vaultProtocolUtils.fromBase64(result.request.requestId),
    ).toHaveLength(32);
    expect(result.privateKey.extractable).toBe(false);
    expect(JSON.stringify(result.request)).not.toContain('privateKey');
  });
});
