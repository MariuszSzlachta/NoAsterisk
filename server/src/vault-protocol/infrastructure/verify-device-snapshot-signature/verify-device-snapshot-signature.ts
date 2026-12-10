import { webcrypto } from 'node:crypto';

import { canonicalizeJsonValue } from '@shared/infrastructure/canonicalize-json-value';
import { parseJsonValue } from '@shared/application/parse-json-value';
import { decodeSnapshotSignature } from '@vault-protocol/infrastructure/decode-snapshot-signature';
import { isExpectedDeviceSnapshotHeader } from '@vault-protocol/infrastructure/is-expected-device-snapshot-header';
import { isPublicP256Jwk } from '@vault-protocol/infrastructure/is-public-p256-jwk';
import { snapshotSignatureConstants } from '@vault-protocol/infrastructure/snapshot-signature-constants';

export const deviceSnapshotSignature = Object.freeze({
  verify: async (input: {
    readonly signingPublicKey: string | null;
    readonly accountId: string;
    readonly workspaceId: string;
    readonly snapshot: {
      readonly vaultId: string;
      readonly keyId: string;
      readonly deviceId: string;
      readonly revision: number;
      readonly previousEnvelopeHash: string;
      readonly header: string;
      readonly ciphertext: string;
      readonly signature: string;
    };
  }): Promise<boolean> => {
    try {
      if (input.signingPublicKey === null) {
        return false;
      }

      const publicKey = parseJsonValue(input.signingPublicKey);
      const header = parseJsonValue(input.snapshot.header);
      if (!isPublicP256Jwk(publicKey)) {
        return false;
      }

      if (!isExpectedDeviceSnapshotHeader(header, input.snapshot)) {
        return false;
      }

      if (
        header.accountId !== input.accountId ||
        header.workspaceId !== input.workspaceId
      ) {
        return false;
      }

      const signature = decodeSnapshotSignature(input.snapshot.signature);
      if (signature.length === 0 || signature.length > 4_000) {
        return false;
      }

      const payload = new TextEncoder().encode(
        `${snapshotSignatureConstants.domain}|${JSON.stringify(canonicalizeJsonValue(header))}|${input.snapshot.ciphertext}`,
      );
      const key = await webcrypto.subtle.importKey(
        'jwk',
        publicKey,
        { name: 'ECDSA', namedCurve: 'P-256' },
        false,
        ['verify'],
      );
      return await webcrypto.subtle.verify(
        { name: 'ECDSA', hash: 'SHA-256' },
        key,
        signature,
        payload,
      );
    } catch {
      return false;
    }
  },
});
