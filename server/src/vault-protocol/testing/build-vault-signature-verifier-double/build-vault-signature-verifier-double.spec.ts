import { buildVaultSignatureVerifierDouble } from '@vault-protocol/testing/build-vault-signature-verifier-double';

describe('buildVaultSignatureVerifierDouble', () => {
  it('accepts both synthetic device and recovery signatures', async (): Promise<void> => {
    const verifier = buildVaultSignatureVerifierDouble();
    const message = new TextEncoder().encode('message');

    await expect(
      verifier.verifyDevice('key', message, 'signature'),
    ).resolves.toBe(true);
    await expect(
      verifier.verifyRecovery('key', message, 'signature'),
    ).resolves.toBe(true);
  });
});
