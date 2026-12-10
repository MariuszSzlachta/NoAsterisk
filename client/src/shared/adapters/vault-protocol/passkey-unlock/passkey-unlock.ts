import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertVaultSessionCurrent } from '#shared/adapters/persistence/session/assert-vault-session-current';
import { recoveryCode } from '#shared/adapters/vault-protocol/recovery-code';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultPasskeyCeremony } from '#shared/adapters/webauthn/vault-passkey-ceremony';
import { issueServerShare } from '#shared/api/vault-protocol/issue-server-share';
import { passkeyUnlockApi } from '#shared/api/vault-protocol/passkey-unlock';
import { vaultBootstrap } from '#shared/api/vault-protocol/vault-bootstrap';

export const passkeyUnlock = Object.freeze({
  enable: async (code: string): Promise<void> => {
    const material = encryptedPersistence.requireVaultSyncMaterial();
    const generation = encryptedPersistence.getGeneration();
    const bootstrap = await vaultBootstrap.get();
    assertVaultSessionCurrent(
      encryptedPersistence,
      generation,
      material.context,
    );
    if (
      bootstrap.status !== 'available' ||
      bootstrap.deviceId !== material.context.deviceId ||
      bootstrap.vaultId !== material.context.vaultId ||
      bootstrap.keyId !== material.context.keyId ||
      bootstrap.deviceEnvelope === undefined
    ) {
      throw new Error('Vault device envelope is unavailable');
    }

    const context = {
      ...material.context,
      vaultId: bootstrap.vaultId,
      keyId: bootstrap.keyId,
    };
    const localShare = await encryptedPersistence.readVaultLocalShare(context);
    assertVaultSessionCurrent(
      encryptedPersistence,
      generation,
      material.context,
    );
    if (localShare === undefined) {
      throw new Error('LocalShare is unavailable');
    }

    const vmk = await recoveryCode.restore(code);
    try {
      assertVaultSessionCurrent(
        encryptedPersistence,
        generation,
        material.context,
      );
      const serverShare = await issueServerShare(context.deviceId);
      try {
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          material.context,
        );
        await encryptedPersistence.verifyVaultVmk(vmk, context);
        const passkey = await vaultPasskeyCeremony.run(context);
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          material.context,
        );
        const wrappingKey = await vaultProtocol.derivePrfKey(
          passkey.prfKey,
          serverShare,
          { ...context, credentialId: passkey.credentialId },
        );
        const envelope = await vaultProtocol.wrapVmk(
          vmk,
          wrappingKey,
          { ...context, credentialId: passkey.credentialId },
          vaultProtocolConstants.passkeyWrapPurpose,
        );
        assertVaultSessionCurrent(
          encryptedPersistence,
          generation,
          material.context,
        );
        await passkeyUnlockApi.enable({
          vaultId: context.vaultId,
          keyId: context.keyId,
          deviceId: context.deviceId,
          passkeyEnvelope: JSON.stringify(envelope),
        });
      } finally {
        serverShare.fill(0);
      }
    } finally {
      vmk.fill(0);
    }
  },
});
