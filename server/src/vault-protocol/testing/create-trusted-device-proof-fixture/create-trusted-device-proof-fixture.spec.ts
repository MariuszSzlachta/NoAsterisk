import { isJsonObject } from '@shared/application/is-json-object';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { createTrustedDeviceProofFixture } from '@vault-protocol/testing/create-trusted-device-proof-fixture';

describe('createTrustedDeviceProofFixture', () => {
  it('creates a signed proof with a public signing key', async () => {
    const fixture = await createTrustedDeviceProofFixture();
    const proof = parseJsonValue(fixture.proof);

    expect(isJsonObject(proof)).toBe(true);
    if (!isJsonObject(proof)) {
      throw new Error('Expected trusted-device proof fixture object');
    }

    expect(proof.kind).toBe('budgetflow/trusted-device-qr');
    expect(typeof proof.signature).toBe('string');
    const publicKey = parseJsonValue(fixture.publicKey);
    expect(isJsonObject(publicKey)).toBe(true);
    if (!isJsonObject(publicKey)) {
      throw new Error('Expected public signing key fixture object');
    }

    expect(publicKey.kty).toBe('EC');
    expect(publicKey.crv).toBe('P-256');
  });
});
