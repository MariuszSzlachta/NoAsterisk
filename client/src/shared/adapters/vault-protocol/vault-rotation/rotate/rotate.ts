import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import { recoveryCode as recoveryCodeProtocol } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';
import type { RotateVaultInput } from '#shared/adapters/vault-protocol/vault-rotation/rotate/types';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { rotateVault } from '#shared/api/vault-protocol/rotate-vault';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

export const rotate = async ({
  recoveryCode: code,
  confirmRecoveryCode,
}: RotateVaultInput): Promise<{ readonly recoveryCode: string }> => {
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

  const localShare = await encryptedPersistence.readVaultLocalShare(context);
  assertVaultSessionCurrent(encryptedPersistence, generation, material.context);
  if (localShare === undefined) {
    throw new Error('Vault rotation requires LocalShare');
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
        const nextContext = { ...context, keyId: crypto.randomUUID() };
        const idempotencyKey = crypto.randomUUID();
        const nextKeys = await vaultProtocol.deriveKeys(nextVmk, nextContext);
        const nextWrappingKey = await vaultProtocol.deriveDeviceKey(
          localShare,
          serverShare,
          nextContext,
        );
        const nextEnvelope = await vaultProtocol.wrapVmk(
          nextVmk,
          nextWrappingKey,
          { ...nextContext, deviceId: context.deviceId },
          vaultProtocolConstants.deviceWrapPurpose,
        );
        const nextPasskeyEnvelope =
          bootstrap.securityProfile !== 'high-security' &&
          bootstrap.passkeyEnvelope !== undefined
            ? await (async (): Promise<string | undefined> => {
                try {
                  const passkey = await vaultPasskeyCeremony.run(context);
                  const passkeyWrappingKey = await vaultProtocol.derivePrfKey(
                    passkey.prfKey,
                    serverShare,
                    {
                      ...nextContext,
                      deviceId: context.deviceId,
                      credentialId: passkey.credentialId,
                    },
                  );
                  const passkeyEnvelope = await vaultProtocol.wrapVmk(
                    nextVmk,
                    passkeyWrappingKey,
                    {
                      ...nextContext,
                      deviceId: context.deviceId,
                      credentialId: passkey.credentialId,
                    },
                    vaultProtocolConstants.passkeyWrapPurpose,
                  );
                  return JSON.stringify(passkeyEnvelope);
                } catch {
                  // Standard rotation remains available through split unlock when PRF
                  // is unavailable or the optional ceremony is cancelled.
                  return undefined;
                }
              })()
            : undefined;

        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          material.context,
        );
        await encryptedPersistence.rotateVaultKeys(
          { ...nextKeys, localShare },
          nextContext,
          {
            idempotencyKey,
            envelopePurpose: vaultProtocolConstants.deviceWrapPurpose,
            envelope: JSON.stringify(nextEnvelope),
            ...(nextPasskeyEnvelope === undefined
              ? {}
              : { passkeyEnvelope: nextPasskeyEnvelope }),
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
          envelopePurpose: vaultProtocolConstants.deviceWrapPurpose,
          envelope: JSON.stringify(nextEnvelope),
          ...(nextPasskeyEnvelope === undefined
            ? {}
            : { passkeyEnvelope: nextPasskeyEnvelope }),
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
