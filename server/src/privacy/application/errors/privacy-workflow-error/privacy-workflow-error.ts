export class PrivacyWorkflowError extends Error {
  override get name(): string {
    return 'PrivacyWorkflowError';
  }

  constructor(
    public readonly code: 'NotFound' | 'Conflict' | 'Denied' | 'Unavailable',
  ) {
    super(code);
  }
}
