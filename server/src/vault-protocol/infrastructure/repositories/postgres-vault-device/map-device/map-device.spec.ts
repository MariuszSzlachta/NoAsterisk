import { mapDevice } from '@vault-protocol/infrastructure/repositories/postgres-vault-device/map-device/map-device';
import type { VaultDeviceRow } from '@vault-protocol/infrastructure/repositories/postgres-vault-device/map-device/types';

describe('mapDevice', () => {
  it('maps dates and includes available optional device fields', () => {
    const createdAt = new Date('2026-01-02T03:04:05.000Z');
    const lastSeenAt = new Date('2026-02-03T04:05:06.000Z');
    const revokedAt = new Date('2026-03-04T05:06:07.000Z');
    const row: VaultDeviceRow = {
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'revoked',
      createdAt,
      lastSeenAt,
      signingPublicKey: 'public-key',
      revokedAt,
    };

    expect(mapDevice(row)).toEqual({
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'revoked',
      createdAt: createdAt.toISOString(),
      lastSeenAt: lastSeenAt.toISOString(),
      signingPublicKey: 'public-key',
      revokedAt: revokedAt.toISOString(),
    });
  });

  it('omits absent optional device fields', () => {
    const row: VaultDeviceRow = {
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: new Date('2026-01-02T03:04:05.000Z'),
      lastSeenAt: new Date('2026-02-03T04:05:06.000Z'),
      signingPublicKey: null,
      revokedAt: null,
    };

    expect(mapDevice(row)).toEqual({
      deviceId: 'device-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      status: 'active',
      createdAt: '2026-01-02T03:04:05.000Z',
      lastSeenAt: '2026-02-03T04:05:06.000Z',
    });
  });
});
