import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';

describe('PrivacyWorkflowError', () => {
  it('uses the workflow code as its message and error name', () => {
    const error = new PrivacyWorkflowError('Denied');

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Denied');
    expect(error.name).toBe('PrivacyWorkflowError');
    expect(error.code).toBe('Denied');
  });
});
