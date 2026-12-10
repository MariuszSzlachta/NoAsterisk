import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import { recoveryCode as recoveryCodeProtocol } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

export const rotateWithPasskey = async (
  code: string,
  confirmRecoveryCode: (code: string) => Promise<boolean>,
): Promise<{ readonly recoveryCode: string }> => {
  const material = encryptedPersistence.requireVaultSyncMaterial();
  const generation = encryptedPersistence.getGeneration();
  const bootstrap = await vaultBootstrap.get();
  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  if (
    bootstrap.status !== 'available' ||
    bootstrap.recoveryPublicKey !== undefined
  ) {
    throw new Error('Vault rotation requires an enrolled device');
  }

  const context = {
    ...material.context,
    vaultId: bootstrap.vaultId,
    keyId: bootstrap.keyId,
  };
  const pending = await encryptedPersistence.getPendingVaultRotation();
  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  if (
    pending !== undefined &&
    material.context.keyId === pending.nextKeyId &&
    bootstrap.keyId === pending.currentKeyId
  ) {
    throw new Error('Pending vault rotation must be resumed first');
  }

  const currentVmk = await recoveryCodeProtocol.restore(code);
  try {
    assertVaultSessionCurrent(
      encryptedPersistence,
      generation,
      material.context,
    );
    await encryptedPersistence.verifyVaultVmk(currentVmk, context);
    const nextVmk = vaultProtocol.generateVmk();
    try {
      const nextRecoveryCode = await recoveryCodeProtocol.encode(nextVmk);
      if (!(await confirmRecoveryCode(nextRecoveryCode))) {
        throw new VaultRotationCancelledError();
      }

      assertVaultSessionCurrent(
        encryptedPersistence,
        generation,
        material.context,
      );
      const serverShare = await issueServerShare(context.deviceId);
      try {
        const passkey = await vaultPasskeyCeremony.run(context);
        const nextContext = { ...context, keyId: crypto.randomUUID() };
        const nextKeys = await vaultProtocol.deriveKeys(nextVmk, nextContext);
        const wrappingKey = await vaultProtocol.derivePrfKey(
          passkey.prfKey,
          serverShare,
          {
            ...nextContext,
            deviceId: context.deviceId,
            credentialId: passkey.credentialId,
          },
        );
        const nextEnvelope = await vaultProtocol.wrapVmk(
          nextVmk,
          wrappingKey,
          {
            ...nextContext,
            deviceId: context.deviceId,
            credentialId: passkey.credentialId,
          },
          vaultProtocolConstants.passkeyWrapPurpose,
        );
        const idempotencyKey = crypto.randomUUID();
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          material.context,
        );
        await encryptedPersistence.rotateVaultKeys(
          { ...nextKeys, localShare: null },
          nextContext,
          {
            idempotencyKey,
            envelopePurpose: vaultProtocolConstants.passkeyWrapPurpose,
            envelope: JSON.stringify(nextEnvelope),
            nextVmk,
            recoveryBackupConfirmed: true,
          },
        );
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          nextContext,
        );
        const result = await rotateVault.rotate({
          vaultId: context.vaultId,
          deviceId: context.deviceId,
          currentKeyId: context.keyId,
          nextKeyId: nextContext.keyId,
          envelopePurpose: vaultProtocolConstants.passkeyWrapPurpose,
          envelope: JSON.stringify(nextEnvelope),
          idempotencyKey,
        });
        if (result.keyId !== nextContext.keyId) {
          throw new Error('Vault rotation key confirmation mismatch');
        }

        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          nextContext,
        );
        await encryptedPersistence.clearPendingVaultRotation(idempotencyKey);
        return { recoveryCode: nextRecoveryCode };
      } finally {
        serverShare.fill(0);
      }
    } finally {
      nextVmk.fill(0);
    }
  } finally {
    currentVmk.fill(0);
  }
};
