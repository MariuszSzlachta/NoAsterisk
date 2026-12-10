import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import { recoveryCode as recoveryCodeProtocol } from '#shared/adapters/vault-protocol/recovery-code';
import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

export const resumePending = async (
  confirmRecoveryCode?: (code: string) => Promise<boolean>,
): Promise<boolean> => {
  const material = encryptedPersistence.requireVaultSyncMaterial();
  const generation = encryptedPersistence.getGeneration();
  const pending = await encryptedPersistence.getPendingVaultRotation();
  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  if (pending === undefined) {
    return false;
  }

  const bootstrap = await vaultBootstrap.get();
  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  if (
    bootstrap.status !== 'empty' &&
    bootstrap.recoveryPublicKey !== undefined
  ) {
    throw new Error(
      'Pending vault rotation requires recovery authority support',
    );
  }

  if (material.context.keyId !== pending.nextKeyId) {
    throw new Error('Pending rotation key does not match the active vault');
  }

  if (pending.recoveryBackupConfirmed !== true) {
    if (confirmRecoveryCode === undefined) {
      throw new Error('Pending rotation has no confirmed recovery backup');
    }

    const transfer = encryptedPersistence.getVaultTransferMaterial(
      material.context,
    );
    try {
      const code = await recoveryCodeProtocol.encode(transfer.vmk);
      if (!(await confirmRecoveryCode(code))) {
        throw new VaultRotationCancelledError();
      }

      assertVaultSessionCurrent(
        encryptedPersistence,
        generation,
        material.context,
      );
      await encryptedPersistence.confirmPendingVaultRotationBackup(
        pending.idempotencyKey,
      );
    } finally {
      transfer.vmk.fill(0);
    }
  }

  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  const result = await rotateVault.rotate({
    vaultId: material.context.vaultId,
    deviceId: material.context.deviceId,
    currentKeyId: pending.currentKeyId,
    nextKeyId: pending.nextKeyId,
    envelopePurpose: pending.envelopePurpose,
    envelope: pending.envelope,
    ...(pending.passkeyEnvelope === undefined
      ? {}
      : { passkeyEnvelope: pending.passkeyEnvelope }),
    idempotencyKey: pending.idempotencyKey,
  });
  if (result.keyId !== pending.nextKeyId) {
    throw new Error('Pending vault rotation confirmation mismatch');
  }

  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  await encryptedPersistence.clearPendingVaultRotation(pending.idempotencyKey);
  return true;
};
