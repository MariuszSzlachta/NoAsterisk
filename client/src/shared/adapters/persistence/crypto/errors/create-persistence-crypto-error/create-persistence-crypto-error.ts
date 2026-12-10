import { PersistenceCryptoError } from '#shared/adapters/persistence/crypto/errors/create-persistence-crypto-error/persistence-crypto-error';

export const createPersistenceCryptoError = (
  message: string,
  options?: ErrorOptions,
): PersistenceCryptoError => new PersistenceCryptoError(message, options);
