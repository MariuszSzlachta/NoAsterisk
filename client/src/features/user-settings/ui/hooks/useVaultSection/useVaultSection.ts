import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { useTranslation } from 'react-i18next';

import { synchronizeVault } from '#features/user-settings/api/synchronize-vault';
import type { RemoteVaultSnapshot } from '#features/user-settings/api/synchronize-vault/types';
import { createValidatedVaultPayload } from '#features/user-settings/model/create-validated-vault-payload';
import { estimateSizeKb } from '#features/user-settings/model/estimate-size-kb';
import { formatSyncDate } from '#features/user-settings/model/format-sync-date';
import { requiresVaultCheckpoint } from '#features/user-settings/model/requires-vault-checkpoint';
import { resolveVaultSyncStatus } from '#features/user-settings/model/resolve-vault-sync-status';
import type { DataStats } from '#features/user-settings/model/types/data-stats';
import type { VaultInfo } from '#features/user-settings/model/types/vault-info';
import type { VaultCollectionBridge } from '#features/user-settings/model/vault-collection-bridge';
import { serializeVaultPayload } from '#features/user-settings/model/vault-payload';
import { VaultPayloadError } from '#features/user-settings/model/vault-payload-error';
import { useVaultSyncRecovery } from '#features/user-settings/store/useVaultSyncRecovery';
import { captureVaultRestoreScope } from '#features/user-settings/ui/hooks/capture-vault-restore-scope';
import { restoreRemoteVault } from '#features/user-settings/ui/hooks/restore-remote-vault';
import { restoreVaultFile } from '#features/user-settings/ui/hooks/restore-vault-file';
import { useRotationRecoveryConfirmation } from '#features/user-settings/ui/hooks/useRotationRecoveryConfirmation';
import type { UseVaultSectionResult } from '#features/user-settings/ui/hooks/useVaultSection/use-vault-section-result';
import {
  encryptedPersistence,
  persistenceSyncMetadata,
} from '#shared/adapters/persistence';
import { PersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors';
import { currentHighSecurity } from '#shared/adapters/vault-protocol/current-high-security';
import { rotateWithRecoveryAuthority } from '#shared/adapters/vault-protocol/dual-root-vault-rotation';
import { passkeyUnlock } from '#shared/adapters/vault-protocol/passkey-unlock';
import { InvalidRecoveryBackupError } from '#shared/adapters/vault-protocol/recovery-backup/decode/invalid-recovery-backup-error';
import { vaultRotation } from '#shared/adapters/vault-protocol/vault-rotation';
import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';
import { ApiError } from '#shared/api';
import { syncSnapshotApi } from '#shared/api/vault-protocol/sync-snapshot-api';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';
import { webauthnCredentials } from '#shared/api/vault-protocol/webauthn-credentials';
import { useToast } from '#shared/hooks/useToast';

export const useVaultSection = (
  collections: VaultCollectionBridge,
): UseVaultSectionResult => {
  const { t } = useTranslation();
  const addToast = useToast((s) => s.addToast);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isChangingSecurity, setIsChangingSecurity] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const rotationRecoveryConfirmation = useRotationRecoveryConfirmation();
  const [isHighSecurity, setIsHighSecurity] = useState(false);
  const [isPasskeyUnlock, setIsPasskeyUnlock] = useState(false);
  const [remoteSnapshot, setRemoteSnapshot] = useState<RemoteVaultSnapshot>();
  const [hasRemoteError, setHasRemoteError] = useState(false);
  const [importError, setImportError] = useState<string | undefined>();
  const [fileInputKey, setFileInputKey] = useState(0);
  const [hasConflict, setHasConflict] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const records = collections.useRecords();
  const syncMetadata = useSyncExternalStore(
    persistenceSyncMetadata.subscribe,
    persistenceSyncMetadata.get,
    persistenceSyncMetadata.get,
  );

  const loadRemoteSnapshot = async (): Promise<
    RemoteVaultSnapshot | undefined
  > => {
    try {
      const material = encryptedPersistence.requireVaultSyncMaterial();
      const response = await syncSnapshotApi.get(material.context.vaultId);
      if (response.status === 'available' && response.snapshot !== undefined) {
        setRemoteSnapshot(response.snapshot);
        setHasRemoteError(false);
        return response.snapshot;
      }

      setRemoteSnapshot(undefined);

      setHasRemoteError(false);
      return undefined;
    } catch {
      setHasRemoteError(true);
      return undefined;
    }
  };

  useEffect(() => {
    void loadRemoteSnapshot();
  }, []);

  useEffect(() => {
    void vaultBootstrap
      .get()
      .then((bootstrap) => {
        setIsHighSecurity(
          bootstrap.status === 'available' &&
            bootstrap.securityProfile === 'high-security',
        );
        setIsPasskeyUnlock(
          bootstrap.status === 'available' &&
            bootstrap.passkeyEnvelope !== undefined,
        );
      })
      .catch(() => {
        setIsHighSecurity(false);
      });
  }, []);

  const recoveryNotice = useVaultSyncRecovery((state) => state.notice);
  const noticeRevision =
    recoveryNotice !== undefined &&
    recoveryNotice.generation === encryptedPersistence.getGeneration()
      ? recoveryNotice.revision
      : 0;
  const checkpointRequired = requiresVaultCheckpoint(
    Math.max(remoteSnapshot?.revision ?? 0, noticeRevision),
    syncMetadata.observedRevision,
    syncMetadata.highWaterEnvelopeHash,
  );
  const status = checkpointRequired
    ? 'recovery-required'
    : resolveVaultSyncStatus({
        hasConflict,
        hasRemoteError,
        isSyncing,
        isDirty: syncMetadata.isDirty,
        observedRevision: syncMetadata.observedRevision,
        remoteRevision: remoteSnapshot?.revision,
      });
  const lastSync = syncMetadata.lastSuccessfulSyncAt
    ? formatSyncDate(syncMetadata.lastSuccessfulSyncAt)
    : undefined;
  const vaultInfo: VaultInfo = {
    status,
    lastSync,
    remoteRevision: remoteSnapshot?.revision,
  };
  const dataStats: DataStats = useMemo(() => {
    const payload = createValidatedVaultPayload(records);
    return {
      transactions: payload.transactions.length,
      categories: payload.categories.length,
      budgets: payload.budgets.length,
      rules: payload.rules.length,
      periodHistory: payload.periodHistory.length,
      importHistory: payload.importHistory.length,
      sizeKb: estimateSizeKb(serializeVaultPayload(payload)),
    };
  }, [records]);

  const performSync = async (force = false): Promise<void> => {
    setIsSyncing(true);
    try {
      const result = await synchronizeVault({ force, records });
      if (result.status === 'conflict') {
        setHasConflict(true);
        if (result.snapshot !== undefined) {
          setRemoteSnapshot(result.snapshot);
        }

        return;
      }

      if (result.status === 'recovery-required') {
        setRemoteSnapshot(result.snapshot);
        return;
      }

      setHasConflict(false);
      if (result.snapshot !== undefined) {
        setRemoteSnapshot(result.snapshot);
      } else {
        await loadRemoteSnapshot();
      }

      addToast(t('settings.vault.syncSuccess'), 'success');
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setHasConflict(true);
      } else {
        addToast(t('settings.vault.syncError'), 'error');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSync = (): void => {
    if (checkpointRequired) {
      return;
    }

    if (
      remoteSnapshot !== undefined &&
      (hasConflict || status === 'remote-newer') &&
      !window.confirm(t('settings.vault.overwriteConfirmation'))
    ) {
      return;
    }

    void performSync(
      remoteSnapshot !== undefined &&
        (hasConflict || status === 'remote-newer'),
    );
  };

  const handleRestore = (): void => {
    if (isSyncing || isRotating || isChangingSecurity || checkpointRequired) {
      return;
    }

    setIsSyncing(true);
    void restoreRemoteVault(collections)
      .then(() => {
        setHasConflict(false);
        addToast(t('settings.vault.restoreSuccess'), 'success');
        void loadRemoteSnapshot();
      })
      .catch(() => {
        addToast(t('settings.vault.restoreError'), 'error');
        void loadRemoteSnapshot();
      })
      .finally(() => {
        setIsSyncing(false);
      });
  };

  const handleExport = (): void => {
    const payload = createValidatedVaultPayload(records);
    const blob = new Blob([serializeVaultPayload(payload)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.setAttribute('href', url);
    anchor.setAttribute(
      'download',
      `budget-export-${new Date().toISOString().slice(0, 10)}.json`,
    );
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleEnableHighSecurity = (): void => {
    const code = window.prompt(t('settings.vault.highSecurityRecoveryPrompt'));
    if (code === null || code.length === 0 || isChangingSecurity) {
      return;
    }

    setIsChangingSecurity(true);
    void currentHighSecurity[isHighSecurity ? 'disable' : 'enable'](code)
      .then(() => {
        const nextHighSecurity = !isHighSecurity;
        setIsHighSecurity(nextHighSecurity);
        if (nextHighSecurity) {
          setIsPasskeyUnlock(true);
        }

        addToast(
          t(
            isHighSecurity
              ? 'settings.vault.highSecurityDisabled'
              : 'settings.vault.highSecurityEnabled',
          ),
          'success',
        );
      })
      .catch(() => {
        addToast(t('settings.vault.highSecurityError'), 'error');
      })
      .finally(() => {
        setIsChangingSecurity(false);
      });
  };

  const handleEnablePasskeyUnlock = (): void => {
    const code = window.prompt(t('settings.vault.passkeyRecoveryPrompt'));
    if (
      code === null ||
      code.length === 0 ||
      isChangingSecurity ||
      isPasskeyUnlock ||
      isHighSecurity
    ) {
      return;
    }

    setIsChangingSecurity(true);
    void (async () => {
      const bootstrap = await vaultBootstrap.get();
      if (bootstrap.status !== 'available') {
        throw new Error('Vault is unavailable');
      }

      await webauthnCredentials.register({
        vaultId: bootstrap.vaultId,
        deviceId: bootstrap.deviceId,
      });
      await passkeyUnlock.enable(code);
      setIsPasskeyUnlock(true);
      addToast(t('settings.vault.passkeyEnabled'), 'success');
    })()
      .catch(() => {
        addToast(t('settings.vault.passkeyError'), 'error');
      })
      .finally(() => {
        setIsChangingSecurity(false);
      });
  };

  const handleRotateVmk = (): void => {
    const code = window.prompt(t('settings.vault.rotationRecoveryPrompt'));
    if (code === null || code.length === 0 || isRotating || isSyncing) {
      return;
    }

    setIsRotating(true);
    void (async () => {
      try {
        const bootstrap = await vaultBootstrap.get();
        if (
          bootstrap.status === 'available' &&
          bootstrap.recoveryPublicKey !== undefined
        ) {
          await rotateWithRecoveryAuthority({
            recoveryBackup: code,
            confirmRecoveryBackup:
              rotationRecoveryConfirmation.confirmRecoveryCode,
          });
        } else {
          const isPendingRotationResumed = await vaultRotation.resumePending(
            rotationRecoveryConfirmation.confirmRecoveryCode,
          );
          if (!isPendingRotationResumed) {
            if (isHighSecurity) {
              await vaultRotation.rotateWithPasskey(
                code,
                rotationRecoveryConfirmation.confirmRecoveryCode,
              );
            } else {
              await vaultRotation.rotate({
                recoveryCode: code,
                confirmRecoveryCode:
                  rotationRecoveryConfirmation.confirmRecoveryCode,
              });
            }
          }
        }

        addToast(t('settings.vault.rotationSuccess'), 'success');
      } catch (error) {
        // Promise rejections may carry arbitrary values; branch only on the documented cancellation and API errors.
        if (error instanceof VaultRotationCancelledError) {
          return;
        }

        if (
          error instanceof ApiError &&
          (error.status === 401 || error.code === 'STEP_UP_REQUIRED')
        ) {
          addToast(t('settings.vault.rotationReauthRequired'), 'error');
          return;
        }

        if (error instanceof ApiError && error.status === 429) {
          addToast(t('settings.vault.rotationRateLimited'), 'error');
          return;
        }

        if (
          error instanceof InvalidRecoveryBackupError ||
          error instanceof PersistenceCryptoError
        ) {
          addToast(t('settings.vault.rotationRecoveryRejected'), 'error');
          return;
        }

        addToast(t('settings.vault.rotationError'), 'error');
      } finally {
        setIsRotating(false);
      }
    })();
  };

  const importVaultFile = async (file: File): Promise<void> => {
    try {
      const scope = captureVaultRestoreScope(collections);
      const result = await restoreVaultFile(file, scope, collections);
      if (result === 'too-large') {
        setImportError(t('settings.vault.tooLarge'));
        return;
      }

      addToast(t('settings.vault.importSuccess'), 'success');
    } catch (error) {
      setImportError(
        error instanceof VaultPayloadError
          ? t('settings.vault.importInvalidFormat')
          : t('settings.vault.importInvalidJson'),
      );
    }
  };

  return {
    rotationRecoveryConfirmation,
    vaultInfo,
    dataStats,
    isSyncing,
    isChangingSecurity,
    isRotating,
    isHighSecurity,
    isPasskeyUnlock,
    importError,
    fileInputKey,
    fileInputRef,
    handleSync,
    handleRestore,
    handleCheckpointRestored: () => {
      setHasConflict(false);
      useVaultSyncRecovery.getState().setNotice(undefined);
      addToast(t('settings.vault.restoreSuccess'), 'success');
      void loadRemoteSnapshot();
    },
    handleExport,
    handleTriggerImport: () => fileInputRef.current?.click(),
    handleFileInputChange: (event) => {
      const file = event.currentTarget.files?.[0];
      if (!file) {
        return;
      }

      setImportError(undefined);
      void importVaultFile(file);
      setFileInputKey((key) => key + 1);
    },
    handleEnableHighSecurity,
    handleEnablePasskeyUnlock,
    handleRotateVmk,
  };
};
