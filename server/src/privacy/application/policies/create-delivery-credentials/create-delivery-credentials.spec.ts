import { createDeliveryCredentials } from '@privacy/application/policies/create-delivery-credentials';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';

describe('createDeliveryCredentials', () => {
  it('derives separate pickup and verification fingerprints from the grant identity', () => {
    const fingerprint = jest.fn((value: string): string => value);
    const protector: DataAccessPackageProtectorPort = {
      seal: jest.fn((body: string): string => body),
      open: jest.fn((ciphertext: string): string => ciphertext),
      fingerprint,
    };

    const credentials = createDeliveryCredentials(
      protector,
      'case-1',
      3,
      'retry-1',
    );

    expect(credentials).toEqual({
      pickupKey: JSON.stringify(['pickup-key', 'case-1', 3, 'retry-1']),
      verificationCode: JSON.stringify([
        'verification-code',
        'case-1',
        3,
        'retry-1',
      ]),
    });
    expect(fingerprint).toHaveBeenCalledTimes(2);
  });
});
