import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { privacyPackagePolicy } from '@privacy/application/constants/privacy-package-policy';

describe('packageEncryptionContext', () => {
  it('binds the encrypted package to its purpose, request and revision', () => {
    expect(packageEncryptionContext('request-1', 4)).toBe(
      JSON.stringify([privacyPackagePolicy.sealedPurpose, 'request-1', 4]),
    );
  });
});
