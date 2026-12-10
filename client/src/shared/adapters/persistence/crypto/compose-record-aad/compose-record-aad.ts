import {
  AAD_PREFIX,
  CRYPTO_VERSION,
} from '#shared/adapters/persistence/crypto/constants';
import { utf8Encoder } from '#shared/adapters/persistence/crypto/utf8-encoder';
import type { PersistenceCollection } from '#shared/adapters/persistence/ports';

export const composeRecordAad = (
  collection: PersistenceCollection,
  id: string,
  cryptoVersion: number = CRYPTO_VERSION,
): ArrayBuffer =>
  utf8Encoder.encode(
    `${AAD_PREFIX}|${String(cryptoVersion)}|${collection}|${id}`,
  ).buffer;
