import { signedEnrollmentDtoLimits } from '@vault-protocol/presentation/dto/signed-enrollment/constants';

describe('signedEnrollmentDtoLimits', () => {
  it('keeps public signed enrollment payload bounds immutable', () => {
    expect(signedEnrollmentDtoLimits).toEqual({
      id: 128,
      publicKey: 10_000,
      envelope: 20_000,
      challenge: 43,
      signature: 128,
      digest: 64,
    });
    expect(Object.isFrozen(signedEnrollmentDtoLimits)).toBe(true);
  });
});
