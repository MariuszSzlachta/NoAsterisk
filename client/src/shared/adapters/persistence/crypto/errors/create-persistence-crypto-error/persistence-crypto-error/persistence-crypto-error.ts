export class PersistenceCryptoError extends Error {
  override get name(): string {
    return 'PersistenceCryptoError';
  }
}
