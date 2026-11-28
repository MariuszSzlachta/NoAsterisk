export class PersistenceCryptoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PersistenceCryptoError';
  }
}

export const createPersistenceCryptoError = (
  message: string,
): PersistenceCryptoError => new PersistenceCryptoError(message);
