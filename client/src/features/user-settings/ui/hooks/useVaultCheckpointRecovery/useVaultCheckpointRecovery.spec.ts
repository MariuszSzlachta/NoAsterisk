import { act, renderHook } from '@testing-library/react';
import type { QRCodeToDataURLOptions } from 'qrcode';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { VAULT_CHECKPOINT_LIFETIME_MS } from '#features/user-settings/model/vault-checkpoint-qr';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import { restoreRemoteVault } from '#features/user-settings/ui/hooks/restore-remote-vault';
import { useVaultCheckpointRecovery } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery';
import type { VaultCheckpointPhase } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';

const records: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};
const collections: VaultCollectionBridge = {
  useRecords: () => records,
  getRecords: () => records,
  publish: () => undefined,
};
const qrCode = vi.hoisted(() => ({
  toDataURL: vi
    .fn<(text: string, options: QRCodeToDataURLOptions) => Promise<string>>()
    .mockResolvedValue('data:image/png;base64,QQ=='),
}));

vi.mock('qrcode', () => ({
  default: qrCode,
}));
vi.mock('#shared/adapters/persistence', () => ({
  encryptedPersistence: {
    getGeneration: () => 1,
    isUnlocked: () => true,
    requireVaultSyncMaterial: () => ({
      context: {
        accountId: 'account',
        workspaceId: 'workspace',
        vaultId: 'vault',
        keyId: 'key',
        deviceId: 'destination',
      },
    }),
    subscribe: () => () => {},
  },
  persistenceSyncMetadata: { get: () => ({ isDirty: false }) },
}));
vi.mock('#features/user-settings/ui/hooks/capture-vault-restore-scope', () => ({
  captureVaultRestoreScope: () => ({
    generation: 1,
    mutationVersion: 0,
    assertCurrent: vi.fn<() => void>(),
  }),
}));
vi.mock('#features/user-settings/ui/hooks/restore-remote-vault', () => ({
  restoreRemoteVault: vi.fn<typeof restoreRemoteVault>(),
}));

const respondTo = (phase: VaultCheckpointPhase): string => {
  if (phase.kind !== 'request') {
    throw new Error('No request');
  }

  return JSON.stringify({
    ...phase.pending.request,
    kind: 'vault-checkpoint-response',
    revision: 3,
    envelopeHash: `${'A'.repeat(43)}=`,
  });
};

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('useVaultCheckpointRecovery', () => {
  it('expires the request and ignores a response for the expired challenge', async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() =>
      useVaultCheckpointRecovery(
        collections,
        vi.fn<() => void>(),
        vi.fn<() => void>(),
      ),
    );
    await act(async () => {
      result.current.startRecovery();
      await qrCode.toDataURL.mock.results[0]?.value;
    });
    const response = respondTo(result.current.phase);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(VAULT_CHECKPOINT_LIFETIME_MS);
    });
    act(() => {
      result.current.submitCode(response);
    });
    expect(result.current.phase.kind).toBe('idle');
    expect(result.current.error).toBe('expired');
    expect(restoreRemoteVault).not.toHaveBeenCalled();
  });

  it('invalidates an in-progress restore when the user cancels the ceremony', async () => {
    const onRestored = vi.fn<() => void>();
    const { result } = renderHook(() =>
      useVaultCheckpointRecovery(collections, onRestored, vi.fn<() => void>()),
    );
    await act(async () => {
      result.current.startRecovery();
      await qrCode.toDataURL.mock.results[0]?.value;
    });
    const response = respondTo(result.current.phase);
    act(() => {
      result.current.submitCode(response);
    });
    vi.mocked(restoreRemoteVault).mockImplementationOnce(
      async (_collections, recovery) => {
        await Promise.resolve();
        recovery?.scope.assertCurrent();
      },
    );
    await act(async () => {
      result.current.restore();
      result.current.cancel();
      await Promise.resolve();
    });
    expect(restoreRemoteVault).toHaveBeenCalledTimes(1);
    expect(result.current.phase.kind).toBe('idle');
    expect(onRestored).not.toHaveBeenCalled();
  });
});
