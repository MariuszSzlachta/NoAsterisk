import { isJsonObject } from '@shared/application/is-json-object';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { createTrustedDeviceProofFixture as createProof } from '@vault-protocol/testing/create-trusted-device-proof-fixture';
import { trustedDeviceProofTestContext as context } from '@vault-protocol/testing/trusted-device-proof-test-context';
import { trustedDeviceProof } from '@vault-protocol/infrastructure/verify-trusted-device-proof';

describe('trustedDeviceProof', () => {
  it('verifies a signed ciphertext-only approval', async () => {
    const fixture = await createProof();

    await expect(
      trustedDeviceProof.verify({
        proof: fixture.proof,
        context,
        expectedSigningPublicKey: fixture.publicKey,
      }),
    ).resolves.toBe(true);
  });

  it('rejects signature, signer and context substitutions', async () => {
    const fixture = await createProof();
    const parsedValue = parseJsonValue(fixture.proof);
    if (!isJsonObject(parsedValue)) {
      throw new Error('Expected proof object');
    }

    const parsed = { ...parsedValue };

    await expect(
      trustedDeviceProof.verify({
        proof: JSON.stringify({
          ...parsed,
          ciphertext: Buffer.alloc(32, 3).toString('base64'),
        }),
        context,
        expectedSigningPublicKey: fixture.publicKey,
      }),
    ).resolves.toBe(false);
    await expect(
      trustedDeviceProof.verify({
        proof: fixture.proof,
        context: { ...context, newDeviceId: 'other-device' },
        expectedSigningPublicKey: fixture.publicKey,
      }),
    ).resolves.toBe(false);
    await expect(
      trustedDeviceProof.verify({
        proof: fixture.proof,
        context,
        expectedSigningPublicKey: JSON.stringify({
          kty: 'EC',
          crv: 'P-256',
          x: 'other',
          y: 'other',
        }),
      }),
    ).resolves.toBe(false);
  });

  it('fails closed for malformed and oversized proofs', async () => {
    await expect(
      trustedDeviceProof.verify({
        proof: '{"ciphertext":"x"}',
        context,
        expectedSigningPublicKey: '{}',
      }),
    ).resolves.toBe(false);
    const fixture = await createProof();
    await expect(
      trustedDeviceProof.verify({
        proof: `${fixture.proof}${'x'.repeat(64_000)}`,
        context,
        expectedSigningPublicKey: fixture.publicKey,
      }),
    ).resolves.toBe(false);
  });
});
