import { privacyPackagePolicy } from '@privacy/application/constants/privacy-package-policy';

export const packageEncryptionContext = (
  id: string,
  revision: number,
): string => JSON.stringify([privacyPackagePolicy.sealedPurpose, id, revision]);
