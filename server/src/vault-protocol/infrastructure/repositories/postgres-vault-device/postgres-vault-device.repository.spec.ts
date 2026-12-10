import { PostgresVaultDeviceRepository } from '@vault-protocol/infrastructure/repositories/postgres-vault-device/postgres-vault-device.repository';

describe('PostgresVaultDeviceRepository', () => {
  it('exposes the vault device repository operations', () => {
    expect(
      Object.getOwnPropertyNames(PostgresVaultDeviceRepository.prototype),
    ).toEqual(['constructor', 'list', 'revoke']);
  });
});
