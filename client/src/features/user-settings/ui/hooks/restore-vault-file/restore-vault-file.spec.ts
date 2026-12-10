import { vaultOperationQueue } from '#model/vault/lib/vault-operation-queue/vault-operation-queue';
import { describe, expect, it, vi } from 'vitest';

import { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { MAX_PLAINTEXT_VAULT_LENGTH } from '#features/user-settings/model/vault-limits';
import {
  createVaultPayload,
  type VaultRecords,
} from '#features/user-settings/model/vault-payload';
import type { VaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/types';
import { restoreVaultFile } from '#features/user-settings/ui/hooks/restore-vault-file';
import { restoreVaultPayload } from '#features/user-settings/ui/hooks/restore-vault-payload';

const records: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};
const payload = createVaultPayload(records, '2026-12-10T00:00:00.000Z');
const collections: VaultCollectionBridge = {
  useRecords: () => records,
  getRecords: () => records,
  publish: () => undefined,
};

const mocks = vi.hoisted(() => ({
  parseVaultPayload: vi.fn<typeof parseVaultPayload>(),
  restoreVaultPayload: vi.fn<typeof restoreVaultPayload>(),
  vaultOperationQueue: vi.fn<typeof vaultOperationQueue>(),
}));

vi.mock('#features/user-settings/model/parse-vault-payload', () => ({
  parseVaultPayload: mocks.parseVaultPayload,
}));
vi.mock('#features/user-settings/ui/hooks/restore-vault-payload', () => ({
  restoreVaultPayload: mocks.restoreVaultPayload,
}));
vi.mock('#model/vault/lib/vault-operation-queue', () => ({
  vaultOperationQueue: mocks.vaultOperationQueue,
}));

describe('restoreVaultFile', () => {
  it('parses a small file and restores it through the serialized queue', async () => {
    const scope: VaultRestoreScope = {
      generation: 1,
      mutationVersion: 1,
      assertCurrent: vi.fn<() => void>(),
    };
    mocks.parseVaultPayload.mockReturnValue(payload);
    mocks.restoreVaultPayload.mockResolvedValue(undefined);
    mocks.vaultOperationQueue.mockImplementation((operation) => operation());

    const result = await restoreVaultFile(
      new File(['synthetic-vault-content'], 'synthetic.json'),
      scope,
      collections,
    );

    expect(result).toBeUndefined();
    expect(scope.assertCurrent).toHaveBeenCalledOnce();
    expect(mocks.parseVaultPayload).toHaveBeenCalledWith(
      'synthetic-vault-content',
    );
    expect(mocks.restoreVaultPayload).toHaveBeenCalledWith(
      payload,
      collections,
      scope,
    );
  });

  it('rejects an oversized file before parsing or restoring it', async () => {
    const scope: VaultRestoreScope = {
      generation: 1,
      mutationVersion: 1,
      assertCurrent: vi.fn<() => void>(),
    };

    const result = await restoreVaultFile(
      new File(['x'.repeat(MAX_PLAINTEXT_VAULT_LENGTH + 1)], 'large.json'),
      scope,
      collections,
    );

    expect(result).toBe('too-large');
    expect(scope.assertCurrent).toHaveBeenCalledOnce();
    expect(mocks.parseVaultPayload).not.toHaveBeenCalled();
    expect(mocks.restoreVaultPayload).not.toHaveBeenCalled();
  });
});
