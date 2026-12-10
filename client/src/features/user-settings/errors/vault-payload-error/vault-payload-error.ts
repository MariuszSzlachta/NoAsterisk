export class VaultPayloadError extends Error {
  override get name(): string {
    return 'VaultPayloadError';
  }

  public constructor(message: string) {
    super(message);
  }
}
