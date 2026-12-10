import { mapAccessPackageRow } from '@privacy/infrastructure/mappers/map-access-package-row';

describe('mapAccessPackageRow', () => {
  it('preserves an explicitly empty non-null grant digest', () => {
    expect(
      mapAccessPackageRow({
        requestId: '00000000-0000-4000-8000-000000000001',
        revision: 1,
        encryptedPackage: 'ciphertext',
        expiresAt: new Date('2026-03-01T00:00:00.000Z'),
        grantDigest: '',
      }),
    ).toEqual({
      revision: 1,
      encryptedPackage: 'ciphertext',
      expiresAt: new Date('2026-03-01T00:00:00.000Z'),
      grantDigest: '',
    });
  });
});
