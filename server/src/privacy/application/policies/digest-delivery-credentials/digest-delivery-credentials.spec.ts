import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';

describe('digestDeliveryCredentials', () => {
  it('fingerprints the recipient and both credentials as one grant', () => {
    const fingerprint = jest.fn((value: string): string => value);
    const protector: DataAccessPackageProtectorPort = {
      seal: jest.fn((body: string): string => body),
      open: jest.fn((ciphertext: string): string => ciphertext),
      fingerprint,
    };

    const digest = digestDeliveryCredentials(
      protector,
      'case-1',
      3,
      'recipient-1',
      { pickupKey: 'pickup', verificationCode: 'verify' },
    );

    expect(digest).toBe(
      JSON.stringify([
        'recipient grant',
        'case-1',
        3,
        'recipient-1',
        'pickup',
        'verify',
      ]),
    );
    expect(fingerprint).toHaveBeenCalledWith(digest);
  });
});
