import { composeRecordAad } from '#shared/adapters/persistence/crypto/compose-record-aad';
import { decryptBytes } from '#shared/adapters/persistence/crypto/decrypt-bytes';
import { createPersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors';
import { isEncryptedRecordEnvelope } from '#shared/adapters/persistence/crypto/is-encrypted-record-envelope';
import type { PersistenceCollection } from '#shared/adapters/persistence/ports';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const decryptRecord = async <TRecord extends object>(
  envelope: object,
  expectedCollection: PersistenceCollection,
  key: CryptoKey,
  validator: (value: object) => value is TRecord,
): Promise<TRecord> => {
  if (!isEncryptedRecordEnvelope(envelope, expectedCollection)) {
    throw createPersistenceCryptoError('Invalid encrypted record envelope');
  }

  const plaintext = await (async (): Promise<ArrayBuffer> => {
    try {
      return await decryptBytes(
        key,
        envelope.ciphertext,
        envelope.iv,
        composeRecordAad(
          envelope.collection,
          envelope.id,
          envelope.cryptoVersion,
        ),
      );
    } catch (error) {
      throw createPersistenceCryptoError(
        'Encrypted record authentication failed',
        { cause: error },
      );
    }
  })();

  const parsed = parseJsonValue(new TextDecoder().decode(plaintext));
  if (parsed === undefined) {
    throw createPersistenceCryptoError('Encrypted record is not valid JSON');
  }

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    Array.isArray(parsed) ||
    !validator(parsed)
  ) {
    throw createPersistenceCryptoError('Encrypted record failed validation');
  }

  return parsed;
};
