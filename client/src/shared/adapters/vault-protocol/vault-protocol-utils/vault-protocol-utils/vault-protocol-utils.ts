import { asBuffer } from '#shared/adapters/vault-protocol/vault-protocol-utils/as-buffer';
import { assertContext } from '#shared/adapters/vault-protocol/vault-protocol-utils/assert-context';
import { assertShare } from '#shared/adapters/vault-protocol/vault-protocol-utils/assert-share';
import { canonicalize } from '#shared/adapters/vault-protocol/vault-protocol-utils/canonicalize';
import { composeAad } from '#shared/adapters/vault-protocol/vault-protocol-utils/compose-aad';
import { createSignaturePayload } from '#shared/adapters/vault-protocol/vault-protocol-utils/create-signature-payload';
import { decrypt } from '#shared/adapters/vault-protocol/vault-protocol-utils/decrypt';
import { deriveHkdfAesKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/derive-hkdf-aes-key';
import { derivePurposeKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/derive-purpose-key';
import { encrypt } from '#shared/adapters/vault-protocol/vault-protocol-utils/encrypt';
import { fromBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/from-base64';
import { hasOnlyKeys } from '#shared/adapters/vault-protocol/vault-protocol-utils/has-only-keys';
import { importHkdfKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/import-hkdf-key';
import { isRecord } from '#shared/adapters/vault-protocol/vault-protocol-utils/is-record';
import { toBase64 } from '#shared/adapters/vault-protocol/vault-protocol-utils/to-base64';
import { validateEnvelope } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-envelope';
import { validateSnapshot } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-snapshot';
import { validateWrapEnvelope } from '#shared/adapters/vault-protocol/vault-protocol-utils/validate-wrap-envelope';

export const vaultProtocolUtils = {
  asBuffer,
  assertContext,
  canonicalize,
  composeAad,
  createSignaturePayload,
  decrypt,
  derivePurposeKey,
  deriveHkdfAesKey,
  encrypt,
  fromBase64,
  hasOnlyKeys,
  isRecord,
  toBase64,
  validateEnvelope,
  validateWrapEnvelope,
  importHkdfKey,
  assertShare,
  validateSnapshot,
};
