import { composeRecordAad } from '#shared/adapters/persistence/crypto/compose-record-aad';
import {
  CRYPTO_VERSION,
  IV_LENGTH,
} from '#shared/adapters/persistence/crypto/constants';
import { encryptBytes } from '#shared/adapters/persistence/crypto/encrypt-bytes';
import { utf8Encoder } from '#shared/adapters/persistence/crypto/utf8-encoder';
import type {
  EncryptedRecordEnvelope,
  PersistenceCollection,
} from '#shared/adapters/persistence/ports';

export const encryptRecord = async (
  collection: PersistenceCollection,
  id: string,
  record: object,
  key: CryptoKey,
  updatedAt: number = Date.now(),
): Promise<EncryptedRecordEnvelope> => {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const ciphertext = await encryptBytes(
    key,
    utf8Encoder.encode(JSON.stringify(record)),
    iv,
    new Uint8Array(composeRecordAad(collection, id)),
  );

  return {
    id,
    collection,
    ciphertext,
    iv: iv.slice().buffer,
    cryptoVersion: CRYPTO_VERSION,
    updatedAt,
  };
};
