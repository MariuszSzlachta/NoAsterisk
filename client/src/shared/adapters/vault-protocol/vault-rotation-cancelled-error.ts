export class VaultRotationCancelledError extends Error {
  constructor() {
    super('Recovery backup confirmation was cancelled');
    this.name = 'VaultRotationCancelledError';
  }
}
