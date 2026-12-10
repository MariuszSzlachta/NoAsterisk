import { MODULE_METADATA } from '@nestjs/common/constants';
import { VAULT_DEVICE_REPOSITORY } from '@vault-protocol/domain/ports/vault-device';
import { VaultProtocolModule } from '@vault-protocol/vault-protocol.module';

describe('VaultProtocolModule', () => {
  it('exports the vault device repository for dependent features', () => {
    expect(
      Reflect.getMetadata(MODULE_METADATA.EXPORTS, VaultProtocolModule),
    ).toContain(VAULT_DEVICE_REPOSITORY);
  });
});
