export class InvalidRecoveryBackupError extends Error {
  constructor() {
    super('Invalid recovery backup');
    this.name = 'InvalidRecoveryBackupError';
  }
}
