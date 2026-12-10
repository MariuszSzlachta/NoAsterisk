import { describe, expect, it } from 'vitest';

import { createTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/create-trusted-device-request';
import { parseTrustedDeviceRequest } from '#shared/adapters/vault-protocol/trusted-device-enrollment/parse-trusted-device-request';

const CONTEXT = {
  accountId: 'account-1',
  workspaceId: 'workspace-1',
  vaultId: 'vault-1',
  keyId: 'key-1',
  oldDeviceId: 'old-device-1',
  newDeviceId: 'new-device-1',
};

describe('parseTrustedDeviceRequest', () => {
  it('parses a request generated from the same enrollment context', async () => {
    const created = await createTrustedDeviceRequest(CONTEXT);

    expect(parseTrustedDeviceRequest(created.request)).toEqual(created.request);
  });
});
