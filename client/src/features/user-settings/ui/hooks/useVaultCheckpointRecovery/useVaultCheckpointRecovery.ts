import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';

import { issueVaultCheckpoint } from '#features/user-settings/api/issue-vault-checkpoint';
import { downloadVaultExport } from '#features/user-settings/model/download-vault-export';
import {
  isVaultCheckpointResponseFor,
  parseVaultCheckpointQr,
  VAULT_CHECKPOINT_LIFETIME_MS,
  type VaultCheckpointQr,
} from '#features/user-settings/model/vault-checkpoint-qr';
import { captureVaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import { restoreRemoteVault } from '#features/user-settings/ui/hooks/restore-remote-vault';
import type {
  CheckpointCode,
  VaultCheckpointPhase,
  VaultCheckpointRecoveryActions,
} from '#features/user-settings/ui/hooks/useVaultCheckpointRecovery/types';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';

const createCode = async (
  value: VaultCheckpointQr,
): Promise<CheckpointCode> => {
  const text = JSON.stringify(value);
  parseVaultCheckpointQr(text);
  return {
    text,
    imageUrl: await QRCode.toDataURL(text, {
      errorCorrectionLevel: 'M',
      width: 384,
    }),
  };
};

export const useVaultCheckpointRecovery = (
  onRestored: () => void,
): VaultCheckpointRecoveryActions => {
  const [phase, setPhase] = useState<VaultCheckpointPhase>({ kind: 'idle' });
  const [error, setError] = useState<VaultCheckpointRecoveryActions['error']>();
  const operation = useRef<
    | { assertCurrent: () => void; timer: ReturnType<typeof setTimeout> }
    | undefined
  >(undefined);

  const cancel = (): void => {
    clearTimeout(operation.current?.timer);
    operation.current = undefined;
    setPhase({ kind: 'idle' });
    setError(undefined);
  };

  useEffect(() => {
    const unsubscribe = encryptedPersistence.subscribe(() => {
      if (operation.current === undefined) return;
      try {
        operation.current.assertCurrent();
      } catch {
        cancel();
      }
    });
    return () => {
      unsubscribe();
      clearTimeout(operation.current?.timer);
      operation.current = undefined;
    };
  }, []);

  const begin = (): (() => void) => {
    cancel();
    const generation = encryptedPersistence.getGeneration();
    const context = encryptedPersistence.requireVaultSyncMaterial().context;
    const deadline = performance.now() + VAULT_CHECKPOINT_LIFETIME_MS;
    const wallDeadline = Date.now() + VAULT_CHECKPOINT_LIFETIME_MS;
    const assertCurrent = (): void => {
      if (
        operation.current?.assertCurrent !== assertCurrent ||
        performance.now() >= deadline ||
        Date.now() >= wallDeadline
      )
        throw new Error('Vault checkpoint ceremony expired or cancelled');
      assertVaultSessionCurrent(encryptedPersistence, generation, context);
    };
    const timer = setTimeout(() => {
      if (operation.current?.assertCurrent !== assertCurrent) return;
      cancel();
      setError('expired');
    }, VAULT_CHECKPOINT_LIFETIME_MS);
    operation.current = { assertCurrent, timer };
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
      const scope = captureVaultRestoreScope();
      const isDirty = persistenceSyncMetadata.get().isDirty;
      setPhase({ kind: 'generating' });
      void createCode(request)
        .then((code) => {
          assertCurrent();
          setPhase({
            kind: 'request',
            pending: { request, scope, code, isDirty },
          });
        })
        .catch(() => {
          if (operation.current?.assertCurrent !== assertCurrent) return;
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
    const assertCurrent = operation.current?.assertCurrent;
    if (assertCurrent === undefined) return;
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
          .then(createCode)
          .then((response) => {
            assertCurrent();
            setPhase({ kind: 'shared', code: response });
          })
          .catch(() => {
            if (operation.current?.assertCurrent !== assertCurrent) return;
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
    const assertCurrent = operation.current?.assertCurrent;
    if (assertCurrent === undefined || phase.kind !== 'review') return;
    try {
      assertCurrent();
      phase.pending.scope.assertCurrent();
      downloadVaultExport();
      setPhase({ ...phase, exported: true });
    } catch {
      setError('failed');
    }
  };

  const restore = (): void => {
    const assertCurrent = operation.current?.assertCurrent;
    if (
      assertCurrent === undefined ||
      phase.kind !== 'review' ||
      (phase.pending.isDirty && !phase.exported)
    )
      return;
    const { pending, response, exported } = phase;
    setPhase({ kind: 'restoring' });
    void restoreRemoteVault({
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
        if (operation.current?.assertCurrent !== assertCurrent) return;
        cancel();
        onRestored();
      })
      .catch(() => {
        if (operation.current?.assertCurrent !== assertCurrent) return;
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
