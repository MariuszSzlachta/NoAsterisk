import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { VAULT_CHECKPOINT_LIFETIME_MS } from '#features/user-settings/model/vault-checkpoint-qr';
import { restoreRemoteVault } from '#features/user-settings/ui/hooks/restore-remote-vault';
import { useVaultCheckpointRecovery } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery';
import type { VaultCheckpointPhase } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue('data:image/png;base64,QQ=='),
  },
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
    assertCurrent: () => {},
  }),
}));
vi.mock('#features/user-settings/ui/hooks/restore-remote-vault', () => ({
  restoreRemoteVault: vi.fn(),
}));

const respondTo = (phase: VaultCheckpointPhase): string => {
  if (phase.kind !== 'request') throw new Error('No request');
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
    const { result } = renderHook(() => useVaultCheckpointRecovery(vi.fn()));
    await act(async () => result.current.startRecovery());
    const response = respondTo(result.current.phase);
    act(() => vi.advanceTimersByTime(VAULT_CHECKPOINT_LIFETIME_MS));
    act(() => result.current.submitCode(response));
    expect(result.current.phase.kind).toBe('idle');
    expect(result.current.error).toBe('expired');
    expect(restoreRemoteVault).not.toHaveBeenCalled();
  });

  it('invalidates an in-progress restore when the user cancels the ceremony', async () => {
    const onRestored = vi.fn();
    const { result } = renderHook(() => useVaultCheckpointRecovery(onRestored));
    await act(async () => result.current.startRecovery());
    const response = respondTo(result.current.phase);
    act(() => result.current.submitCode(response));
    vi.mocked(restoreRemoteVault).mockImplementationOnce(async (recovery) => {
      await Promise.resolve();
      recovery?.scope.assertCurrent();
    });
    await act(async () => {
      result.current.restore();
      result.current.cancel();
    });
    expect(restoreRemoteVault).toHaveBeenCalledTimes(1);
    expect(result.current.phase.kind).toBe('idle');
    expect(onRestored).not.toHaveBeenCalled();
  });
});
