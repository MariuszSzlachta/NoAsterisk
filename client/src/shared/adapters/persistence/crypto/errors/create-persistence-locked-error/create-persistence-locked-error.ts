class PersistenceLockedError extends Error {
  override get name(): string {
    return 'PersistenceLockedError';
  }
}

export const createPersistenceLockedError = (): Error =>
  new PersistenceLockedError('Encrypted financial persistence is locked');
