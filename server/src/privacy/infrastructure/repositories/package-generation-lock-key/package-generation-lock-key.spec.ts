import { createPackageGenerationLockKey } from '@privacy/infrastructure/repositories/package-generation-lock-key';

describe('createPackageGenerationLockKey', () => {
  it('normalizes the case identity and includes the generation version', () => {
    expect(createPackageGenerationLockKey('CASE-ABC', 7)).toBe(
      'privacy:package:case-abc:7',
    );
  });
});
