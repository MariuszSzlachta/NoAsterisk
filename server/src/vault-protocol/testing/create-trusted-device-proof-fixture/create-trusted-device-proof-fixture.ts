import { webcrypto } from 'node:crypto';

import { parseJsonValue } from '@shared/application/parse-json-value';
import { canonicalizeDeviceSignatureFixture } from '@vault-protocol/testing/canonicalize-device-signature-fixture';
import { trustedDeviceProofTestContext } from '@vault-protocol/testing/trusted-device-proof-test-context';

export const createTrustedDeviceProofFixture = async (): Promise<{
  readonly proof: string;
  readonly publicKey: string;
}> => {
  const signer = await webcrypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify'],
  );
  const signingPublicKey = await webcrypto.subtle.exportKey(
    'jwk',
    signer.publicKey,
  );
  const unsigned = {
    ...trustedDeviceProofTestContext,
    formatVersion: 1,
    kind: 'budgetflow/trusted-device-qr',
    requestId: 'request-1',
    oldEphemeralPublicKey: {
      kty: 'EC',
      crv: 'P-256',
      x: 'x',
      y: 'y',
    },
    signingPublicKey,
    nonce: Buffer.alloc(12, 1).toString('base64'),
    ciphertext: Buffer.alloc(32, 2).toString('base64'),
  };
  const payloadValue = parseJsonValue(
    JSON.stringify({
      domain: 'budgetflow/trusted-device-qr/v1',
      ...unsigned,
    }),
  );
  if (payloadValue === undefined) {
    throw new Error('Failed to serialize trusted-device proof fixture');
  }

  const payload = canonicalizeDeviceSignatureFixture(payloadValue);
  const signature = await webcrypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    signer.privateKey,
    new TextEncoder().encode(payload),
  );
  return {
    proof: JSON.stringify({
      ...unsigned,
      signature: Buffer.from(signature).toString('base64'),
    }),
    publicKey: JSON.stringify(signingPublicKey),
  };
};
