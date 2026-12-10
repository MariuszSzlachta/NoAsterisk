import { PostgresWebauthnCredentialRepository } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/postgres-webauthn-credential.repository';

describe('PostgresWebauthnCredentialRepository', () => {
  it('exposes the credential repository operations', () => {
    expect(
      Object.getOwnPropertyNames(
        PostgresWebauthnCredentialRepository.prototype,
      ),
    ).toEqual([
      'constructor',
      'create',
      'findActiveByCredentialId',
      'listActiveByUserId',
      'updateCounter',
      'revoke',
    ]);
  });
});
