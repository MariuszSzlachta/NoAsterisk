import { encryptedPersistence } from '#shared/adapters/persistence';
import { assertRecoveryMatchesVmk } from '#shared/adapters/vault-protocol/high-security/assert-recovery-matches-vmk';
import type { HighSecurityContext } from '#shared/adapters/vault-protocol/high-security/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';
import { vaultSecurity } from '#shared/api/vault-protocol/vault-security';
import type { JsonObject } from '#shared/types/json-value';

export const enableHighSecurity = async (input: {
  readonly context: HighSecurityContext;
  readonly localShare: CryptoKey;
  readonly serverShare: Uint8Array;
  readonly deviceEnvelope: JsonObject;
  readonly prfKey: CryptoKey;
  readonly recoveryCode: string;
  readonly assertCurrent?: () => void;
}): Promise<void> => {
  const deviceContext = {
    accountId: input.context.accountId,
    workspaceId: input.context.workspaceId,
    vaultId: input.context.vaultId,
    keyId: input.context.keyId,
    deviceId: input.context.deviceId,
  };
  const vmk = await vaultProtocol.unwrapVmk(
    input.deviceEnvelope,
    await vaultProtocol.deriveDeviceKey(
      input.localShare,
      input.serverShare,
      deviceContext,
    ),
    deviceContext,
    vaultProtocolConstants.deviceWrapPurpose,
  );
  try {
    await assertRecoveryMatchesVmk(vmk, input.recoveryCode);
    const prfWrappingKey = await vaultProtocol.derivePrfKey(
      input.prfKey,
      input.serverShare,
      input.context,
    );
    const passkeyEnvelope = await vaultProtocol.wrapVmk(
      vmk,
      prfWrappingKey,
      input.context,
      vaultProtocolConstants.passkeyWrapPurpose,
    );
    input.assertCurrent?.();
    await vaultSecurity.enableHighSecurity({
      vaultId: input.context.vaultId,
      keyId: input.context.keyId,
      deviceId: input.context.deviceId,
      passkeyEnvelope: JSON.stringify(passkeyEnvelope),
    });
    input.assertCurrent?.();
    await encryptedPersistence.removeVaultLocalShare(input.context);
  } finally {
    vmk.fill(0);
    input.serverShare.fill(0);
  }
};
