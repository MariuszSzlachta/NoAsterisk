export class PrivacyWorkflowError extends Error {
  constructor(
    public readonly code: 'NotFound' | 'Conflict' | 'Denied' | 'Unavailable',
  ) {
    super(code);
    this.name = 'PrivacyWorkflowError';
  }
}
