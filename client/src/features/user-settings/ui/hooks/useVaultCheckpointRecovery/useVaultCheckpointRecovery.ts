import { useCallback, useEffect, useState } from 'react';
import { createStore } from 'zustand/vanilla';

import { issueVaultCheckpoint } from '#features/user-settings/api/issue-vault-checkpoint';
import {
  isVaultCheckpointResponseFor,
  parseVaultCheckpointQr,
  VAULT_CHECKPOINT_LIFETIME_MS,
  type VaultCheckpointQr,
} from '#features/user-settings/model/vault-checkpoint-qr';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { captureVaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import { restoreRemoteVault } from '#features/user-settings/ui/hooks/restore-remote-vault';
import { createCheckpointCode } from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/create-checkpoint-code';
import type {
  VaultCheckpointOperation,
  VaultCheckpointPhase,
  VaultCheckpointRecoveryActions,
} from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';

export const useVaultCheckpointRecovery = (
  collections: VaultCollectionBridge,
  onRestored: () => void,
  onExportLocalChanges: () => void,
): VaultCheckpointRecoveryActions => {
  const [phase, setPhase] = useState<VaultCheckpointPhase>({ kind: 'idle' });
  const [error, setError] = useState<VaultCheckpointRecoveryActions['error']>();
  const [operation] = useState(() =>
    createStore<{
      readonly activeOperation: VaultCheckpointOperation | undefined;
    }>()(() => ({ activeOperation: undefined })),
  );

  const cancel = useCallback((): void => {
    const active = operation.getState().activeOperation;
    clearTimeout(active?.timer);
    operation.setState({ activeOperation: undefined });
    setPhase({ kind: 'idle' });
    setError(undefined);
  }, [operation]);

  useEffect(() => {
    const unsubscribe = encryptedPersistence.subscribe(() => {
      const active = operation.getState().activeOperation;
      if (active === undefined) {
        return;
      }

      try {
        active.assertCurrent();
      } catch {
        cancel();
      }
    });
    return () => {
      unsubscribe();
      clearTimeout(operation.getState().activeOperation?.timer);
      operation.setState({ activeOperation: undefined });
    };
  }, [cancel, operation]);

  const begin = (): (() => void) => {
    cancel();
    const generation = encryptedPersistence.getGeneration();
    const context = encryptedPersistence.requireVaultSyncMaterial().context;
    const deadline = performance.now() + VAULT_CHECKPOINT_LIFETIME_MS;
    const wallDeadline = Date.now() + VAULT_CHECKPOINT_LIFETIME_MS;
    const assertCurrent = (): void => {
      if (
        operation.getState().activeOperation?.assertCurrent !== assertCurrent ||
        performance.now() >= deadline ||
        Date.now() >= wallDeadline
      ) {
        throw new Error('Vault checkpoint ceremony expired or cancelled');
      }

      assertVaultSessionCurrent(encryptedPersistence, generation, context);
    };
    const timer = setTimeout(() => {
      if (
        operation.getState().activeOperation?.assertCurrent !== assertCurrent
      ) {
        return;
      }

      cancel();
      setError('expired');
    }, VAULT_CHECKPOINT_LIFETIME_MS);
    operation.setState({ activeOperation: { assertCurrent, timer } });
    return assertCurrent;
  };

  const startRecovery = (): void => {
    try {
      const assertCurrent = begin();
      const { accountId, workspaceId, vaultId, keyId, deviceId } =
        encryptedPersistence.requireVaultSyncMaterial().context;
      const request = {
        kind: 'vault-checkpoint-request',
        version: 1,
        accountId,
        workspaceId,
        vaultId,
        keyId,
        destinationDeviceId: deviceId,
        challenge: crypto.randomUUID(),
      } satisfies VaultCheckpointQr;
      const scope = captureVaultRestoreScope(collections);
      const isDirty = persistenceSyncMetadata.get().isDirty;
      setPhase({ kind: 'generating' });
      void createCheckpointCode(request)
        .then((code) => {
          assertCurrent();
          setPhase({
            kind: 'request',
            pending: { request, scope, code, isDirty },
          });
        })
        .catch(() => {
          if (
            operation.getState().activeOperation?.assertCurrent !==
            assertCurrent
          ) {
            return;
          }

          cancel();
          setError('failed');
        });
    } catch {
      cancel();
      setError('failed');
    }
  };

  const startSharing = (): void => {
    try {
      begin();
      setPhase({ kind: 'sharing' });
    } catch {
      cancel();
      setError('failed');
    }
  };

  const submitCode = (text: string): void => {
    const assertCurrent = operation.getState().activeOperation?.assertCurrent;
    if (assertCurrent === undefined) {
      return;
    }

    try {
      assertCurrent();
      const code = parseVaultCheckpointQr(text);
      if (
        phase.kind === 'sharing' &&
        code.kind === 'vault-checkpoint-request'
      ) {
        setError(undefined);
        setPhase({ kind: 'generating' });
        void issueVaultCheckpoint(code, assertCurrent)
          .then(createCheckpointCode)
          .then((response) => {
            assertCurrent();
            setPhase({ kind: 'shared', code: response });
          })
          .catch(() => {
            if (
              operation.getState().activeOperation?.assertCurrent !==
              assertCurrent
            ) {
              return;
            }

            setPhase({ kind: 'sharing' });
            setError('failed');
          });
        return;
      }

      if (
        phase.kind === 'request' &&
        code.kind === 'vault-checkpoint-response' &&
        isVaultCheckpointResponseFor(code, phase.pending.request)
      ) {
        setError(undefined);
        setPhase({
          kind: 'review',
          pending: phase.pending,
          response: code,
          exported: false,
        });
        return;
      }

      throw new Error('Unexpected vault checkpoint QR');
    } catch {
      setError('failed');
    }
  };

  const exportLocalChanges = (): void => {
    const assertCurrent = operation.getState().activeOperation?.assertCurrent;
    if (assertCurrent === undefined || phase.kind !== 'review') {
      return;
    }

    try {
      assertCurrent();
      phase.pending.scope.assertCurrent();
      onExportLocalChanges();
      setPhase({ ...phase, exported: true });
    } catch {
      setError('failed');
    }
  };

  const restore = (): void => {
    const assertCurrent = operation.getState().activeOperation?.assertCurrent;
    if (
      assertCurrent === undefined ||
      phase.kind !== 'review' ||
      (phase.pending.isDirty && !phase.exported)
    ) {
      return;
    }

    const { pending, response, exported } = phase;
    setPhase({ kind: 'restoring' });
    void restoreRemoteVault(collections, {
      request: pending.request,
      response,
      preservedLocalChanges: exported,
      scope: {
        ...pending.scope,
        assertCurrent: (): void => {
          assertCurrent();
          pending.scope.assertCurrent();
        },
      },
    })
      .then(() => {
        if (
          operation.getState().activeOperation?.assertCurrent !== assertCurrent
        ) {
          return;
        }

        cancel();
        onRestored();
      })
      .catch(() => {
        if (
          operation.getState().activeOperation?.assertCurrent !== assertCurrent
        ) {
          return;
        }

        cancel();
        setError('failed');
      });
  };

  return {
    phase,
    error,
    startRecovery,
    startSharing,
    submitCode,
    exportLocalChanges,
    restore,
    cancel,
  };
};
