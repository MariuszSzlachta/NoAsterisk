import { ed25519 } from '@noble/curves/ed25519.js';
import { createPublicKey, verify } from 'node:crypto';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { publicDeviceKeySchema } from '@vault-protocol/infrastructure/adapters/public-device-key-schema';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';

describe('buildVaultSignatureFixture', () => {
  it('creates device and recovery signatures for its message', () => {
    const fixture = buildVaultSignatureFixture();
    const devicePublicKey = createPublicKey({
      key: publicDeviceKeySchema.parse(parseJsonValue(fixture.devicePublicKey)),
      format: 'jwk',
    });

    expect(
      verify(
        'sha256',
        fixture.message,
        { key: devicePublicKey, dsaEncoding: 'ieee-p1363' },
        Buffer.from(fixture.deviceSignature, 'hex'),
      ),
    ).toBe(true);
    expect(
      ed25519.verify(
        Buffer.from(fixture.recoverySignature, 'hex'),
        fixture.message,
        Buffer.from(fixture.recoveryPublicKey, 'hex'),
      ),
    ).toBe(true);
  });

  it('signs the supplied message', () => {
    const message = new TextEncoder().encode('custom transcript');

    expect(buildVaultSignatureFixture(message).message).toBe(message);
  });
});
