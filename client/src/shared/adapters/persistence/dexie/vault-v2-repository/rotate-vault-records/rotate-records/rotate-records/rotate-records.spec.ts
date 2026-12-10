import { describe, expect, it } from 'vitest';

import { VaultV2Database } from '#shared/adapters/persistence/dexie/vault-v2-database';
import { rotateRecords } from '#shared/adapters/persistence/dexie/vault-v2-repository/rotate-vault-records/rotate-records';
import type { RotateVaultRecordsInput } from '#shared/adapters/persistence/dexie/vault-v2-repository/rotate-vault-records/rotate-records/rotate-records/types';

describe('rotateRecords', () => {
  it('rejects before storage access when the vault session is locked', async () => {
    const key = await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt'],
    );
    const input: RotateVaultRecordsInput = {
      database: new VaultV2Database('account', 'workspace', 'vault'),
      currentKey: key,
      nextKey: key,
      nextCheckKey: key,
      currentContext: {
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'current-key',
        deviceId: 'device',
      },
      nextContext: {
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'next-key',
        deviceId: 'device',
      },
      nextLocalShare: null,
      isSessionActive: () => false,
    };

    await expect(rotateRecords(input)).rejects.toThrow(
      'Vault session is locked',
    );
  });
});
