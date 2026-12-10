import { webauthnCredentials } from '@shared/infrastructure/database/schema';
import { mapWebauthnCredential } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/map-webauthn-credential/map-webauthn-credential';

describe('mapWebauthnCredential', () => {
  const row: typeof webauthnCredentials.$inferSelect = {
    id: 'id',
    userId: 'user',
    credentialId: 'credential',
    publicKey: 'AAH/',
    counter: '4',
    transports: 'usb,,nfc',
    supportsPrf: 1,
    credentialDeviceType: 'singleDevice',
    credentialBackedUp: 1,
    createdAt: new Date(0),
    lastUsedAt: null,
    revokedAt: null,
  };

  it('maps persisted credential fields into the stored credential contract', () => {
    expect(mapWebauthnCredential(row)).toEqual({
      id: 'id',
      userId: 'user',
      credentialId: 'credential',
      publicKey: new Uint8Array([0, 1, 255]),
      counter: 4,
      transports: ['usb', 'nfc'],
      supportsPrf: true,
      credentialDeviceType: 'singleDevice',
      credentialBackedUp: true,
    });
  });

  it('maps nullable and unrecognized persisted fields explicitly', () => {
    expect(
      mapWebauthnCredential({
        ...row,
        publicKey: '',
        counter: '0',
        transports: null,
        supportsPrf: 0,
        credentialDeviceType: 'invalid',
        credentialBackedUp: 0,
        revokedAt: new Date(1),
      }),
    ).toEqual({
      id: 'id',
      userId: 'user',
      credentialId: 'credential',
      publicKey: new Uint8Array(),
      counter: 0,
      transports: [],
      supportsPrf: false,
      credentialBackedUp: false,
      revokedAt: new Date(1),
    });
  });
});
