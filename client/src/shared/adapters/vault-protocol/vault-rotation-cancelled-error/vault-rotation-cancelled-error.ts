export class VaultRotationCancelledError extends Error {
  override get name(): string {
    return 'VaultRotationCancelledError';
  }

  constructor() {
    super('Recovery backup confirmation was cancelled');
  }
}
