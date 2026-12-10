import { webcrypto } from 'node:crypto';

import { canonicalizeJsonValue } from '@shared/infrastructure/canonicalize-json-value';
import { isJsonObject } from '@shared/application/is-json-object';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { decodeTrustedDeviceProofBase64 } from '@vault-protocol/infrastructure/decode-trusted-device-proof-base64';
import { isPublicP256Jwk } from '@vault-protocol/infrastructure/is-public-p256-jwk';
import { isTrustedDeviceProofId } from '@vault-protocol/infrastructure/is-trusted-device-proof-id';
import { trustedDeviceProofConstants } from '@vault-protocol/infrastructure/trusted-device-proof-constants';

interface TrustedDeviceProofContext {
  readonly accountId: string;
  readonly workspaceId: string;
  readonly vaultId: string;
  readonly keyId: string;
  readonly oldDeviceId: string;
  readonly newDeviceId: string;
}

export const trustedDeviceProof = Object.freeze({
  verify: async (input: {
    readonly proof: string;
    readonly context: TrustedDeviceProofContext;
    readonly expectedSigningPublicKey: string;
  }): Promise<boolean> => {
    try {
      if (input.proof.length > 64_000) {
        return false;
      }

      const proof = parseJsonValue(input.proof);
      if (
        !isJsonObject(proof) ||
        Object.keys(proof).length !== 14 ||
        proof.formatVersion !== trustedDeviceProofConstants.formatVersion ||
        proof.kind !== trustedDeviceProofConstants.kind ||
        !isTrustedDeviceProofId(proof.accountId) ||
        !isTrustedDeviceProofId(proof.workspaceId) ||
        !isTrustedDeviceProofId(proof.vaultId) ||
        !isTrustedDeviceProofId(proof.keyId) ||
        !isTrustedDeviceProofId(proof.oldDeviceId) ||
        !isTrustedDeviceProofId(proof.newDeviceId) ||
        !isTrustedDeviceProofId(proof.requestId) ||
        !isPublicP256Jwk(proof.oldEphemeralPublicKey) ||
        !isPublicP256Jwk(proof.signingPublicKey) ||
        typeof proof.nonce !== 'string' ||
        typeof proof.ciphertext !== 'string' ||
        typeof proof.signature !== 'string'
      ) {
        return false;
      }

      const expectedKey = parseJsonValue(input.expectedSigningPublicKey);
      if (
        !isPublicP256Jwk(expectedKey) ||
        JSON.stringify(canonicalizeJsonValue(expectedKey)) !==
          JSON.stringify(canonicalizeJsonValue(proof.signingPublicKey)) ||
        proof.accountId !== input.context.accountId ||
        proof.workspaceId !== input.context.workspaceId ||
        proof.vaultId !== input.context.vaultId ||
        proof.keyId !== input.context.keyId ||
        proof.oldDeviceId !== input.context.oldDeviceId ||
        proof.newDeviceId !== input.context.newDeviceId
      ) {
        return false;
      }

      const nonce = decodeTrustedDeviceProofBase64(proof.nonce, 12);
      if (nonce.length !== 12) {
        return false;
      }

      const ciphertext = decodeTrustedDeviceProofBase64(
        proof.ciphertext,
        32_768,
      );
      if (ciphertext.length < 16) {
        return false;
      }

      const signature = decodeTrustedDeviceProofBase64(proof.signature, 384);
      if (
        signature.length === 0 ||
        proof.ciphertext.length >
          trustedDeviceProofConstants.maxCiphertextLength ||
        proof.signature.length > trustedDeviceProofConstants.maxSignatureLength
      ) {
        return false;
      }

      const publicKey = await webcrypto.subtle.importKey(
        'jwk',
        expectedKey,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
      );
      const payload = JSON.stringify(
        canonicalizeJsonValue({
          domain: trustedDeviceProofConstants.domain,
          formatVersion: proof.formatVersion,
          kind: proof.kind,
          requestId: proof.requestId,
          accountId: proof.accountId,
          workspaceId: proof.workspaceId,
          vaultId: proof.vaultId,
          keyId: proof.keyId,
          oldDeviceId: proof.oldDeviceId,
          newDeviceId: proof.newDeviceId,
          oldEphemeralPublicKey: proof.oldEphemeralPublicKey,
          signingPublicKey: proof.signingPublicKey,
          nonce: proof.nonce,
          ciphertext: proof.ciphertext,
        }),
      );
      return await webcrypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        publicKey,
        signature,
        new TextEncoder().encode(payload),
      );
    } catch {
      return false;
    }
  },
});
