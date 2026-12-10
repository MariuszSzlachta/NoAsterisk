import { mapEmptyVaultBootstrap } from '@vault-protocol/infrastructure/mappers/map-vault-bootstrap/map-empty-vault-bootstrap';

describe('mapEmptyVaultBootstrap', () => {
  it('maps an empty vault without optional fields', () => {
    expect(mapEmptyVaultBootstrap('device-1')).toEqual({
      status: 'empty',
      deviceId: 'device-1',
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
