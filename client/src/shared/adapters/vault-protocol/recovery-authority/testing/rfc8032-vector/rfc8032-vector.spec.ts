import { ed25519 } from '@noble/curves/ed25519.js';
import { describe, expect, it } from 'vitest';

import { buildRecoverySignatureVector } from '#shared/adapters/vault-protocol/recovery-authority/testing/rfc8032-vector';

describe('buildRecoverySignatureVector', () => {
  it('provides the valid RFC 8032 public test vector', () => {
    const vector = buildRecoverySignatureVector();

    expect(
      ed25519.verify(vector.signature, vector.message, vector.publicKey),
    ).toBe(true);
  });
});
