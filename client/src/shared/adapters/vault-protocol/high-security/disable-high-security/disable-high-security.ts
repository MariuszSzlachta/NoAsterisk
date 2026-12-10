import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertRecoveryMatchesVmk } from '#shared/adapters/vault-protocol/high-security/assert-recovery-matches-vmk';
import type { HighSecurityContext } from '#shared/adapters/vault-protocol/high-security/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultSecurity } from '#shared/api/vault-protocol/vault-security';
import type { JsonObject } from '#shared/types/json-value';

export const disableHighSecurity = async (input: {
  readonly context: HighSecurityContext;
  readonly serverShare: Uint8Array;
  readonly passkeyEnvelope: JsonObject;
  readonly prfKey: CryptoKey;
  readonly recoveryCode: string;
  readonly assertCurrent?: () => void;
}): Promise<void> => {
  const vmk = await vaultProtocol.unwrapVmk(
    input.passkeyEnvelope,
    await vaultProtocol.derivePrfKey(
      input.prfKey,
      input.serverShare,
      input.context,
    ),
    input.context,
    vaultProtocolConstants.passkeyWrapPurpose,
  );
  try {
    await assertRecoveryMatchesVmk(vmk, input.recoveryCode);
    const localShare = await vaultProtocol.generateLocalShare();
    const deviceContext = {
      accountId: input.context.accountId,
      workspaceId: input.context.workspaceId,
      vaultId: input.context.vaultId,
      keyId: input.context.keyId,
      deviceId: input.context.deviceId,
    };
    const deviceEnvelope = await vaultProtocol.wrapVmk(
      vmk,
      await vaultProtocol.deriveDeviceKey(
        localShare,
        input.serverShare,
        deviceContext,
      ),
      deviceContext,
      vaultProtocolConstants.deviceWrapPurpose,
    );
    input.assertCurrent?.();
    await vaultSecurity.disableHighSecurity({
      vaultId: input.context.vaultId,
      keyId: input.context.keyId,
      deviceId: input.context.deviceId,
      deviceEnvelope: JSON.stringify(deviceEnvelope),
    });
    input.assertCurrent?.();
    await encryptedPersistence.storeVaultLocalShare(deviceContext, localShare);
  } finally {
    vmk.fill(0);
    input.serverShare.fill(0);
  }
};
