export class VaultDecryptionError extends Error {
  override get name(): string {
    return 'VaultDecryptionError';
  }
}
