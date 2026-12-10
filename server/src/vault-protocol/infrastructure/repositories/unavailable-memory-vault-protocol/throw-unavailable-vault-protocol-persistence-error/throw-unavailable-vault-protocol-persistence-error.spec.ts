import { throwUnavailableVaultProtocolPersistenceError } from '@vault-protocol/infrastructure/repositories/unavailable-memory-vault-protocol/throw-unavailable-vault-protocol-persistence-error';

describe('throwUnavailableVaultProtocolPersistenceError', () => {
  it('fails closed with a domain error when memory persistence is unavailable', () => {
    expect(throwUnavailableVaultProtocolPersistenceError).toThrow(
      'Vault protocol persistence is unavailable',
    );
  });
});
