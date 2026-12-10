import { signedEnrollmentFormat } from '@vault-protocol/domain/entities/signed-enrollment/signed-enrollment-format';

describe('signedEnrollmentFormat', () => {
  it('keeps the confirmation and placeholder contract immutable', () => {
    expect(signedEnrollmentFormat).toEqual({
      confirmationDomain: 'budgetflow/enrollment-confirm/v2',
      placeholderEnvelope: '{}',
      placeholderDigest: '0'.repeat(64),
      shareBytes: 32,
    });
    expect(Object.isFrozen(signedEnrollmentFormat)).toBe(true);
  });
});
