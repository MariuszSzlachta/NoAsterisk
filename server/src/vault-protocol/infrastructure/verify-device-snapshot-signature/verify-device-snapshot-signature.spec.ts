import { webcrypto } from 'node:crypto';
import { canonicalizeDeviceSignatureFixture as canonicalize } from '@vault-protocol/testing/canonicalize-device-signature-fixture';
import { deviceSnapshotSignatureTestHeader as header } from '@vault-protocol/testing/device-snapshot-signature-test-header';
import { deviceSnapshotSignature } from '@vault-protocol/infrastructure/verify-device-snapshot-signature';

describe('deviceSnapshotSignature', () => {
  it('verifies a device signature and rejects header substitution', async () => {
    const pair = await webcrypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify'],
    );
    const publicJwk = await webcrypto.subtle.exportKey('jwk', pair.publicKey);
    const ciphertext = 'opaque-ciphertext';
    const payload = new TextEncoder().encode(
      `budgetflow/snapshot-signature/v2|${canonicalize(header)}|${ciphertext}`,
    );
    const signature = await webcrypto.subtle.sign(
      { name: 'ECDSA', hash: 'SHA-256' },
      pair.privateKey,
      payload,
    );
    const snapshot = {
      vaultId: header.vaultId,
      keyId: header.keyId,
      deviceId: header.createdByDeviceId,
      revision: header.revision,
      previousEnvelopeHash: header.previousEnvelopeHash,
      header: JSON.stringify(header),
      ciphertext,
      signature: Buffer.from(signature).toString('base64'),
    };
    await expect(
      deviceSnapshotSignature.verify({
        signingPublicKey: JSON.stringify(publicJwk),
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        snapshot,
      }),
    ).resolves.toBe(true);
    await expect(
      deviceSnapshotSignature.verify({
        signingPublicKey: JSON.stringify(publicJwk),
        accountId: 'account-1',
        workspaceId: 'workspace-1',
        snapshot: {
          ...snapshot,
          header: JSON.stringify({
            ...header,
            createdByDeviceId: 'other-device',
          }),
        },
      }),
    ).resolves.toBe(false);
  });
});
