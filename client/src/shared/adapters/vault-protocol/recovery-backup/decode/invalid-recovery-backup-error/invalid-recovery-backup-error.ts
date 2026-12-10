export class InvalidRecoveryBackupError extends Error {
  override get name(): string {
    return 'InvalidRecoveryBackupError';
  }

  constructor() {
    super('Invalid recovery backup');
  }
}
