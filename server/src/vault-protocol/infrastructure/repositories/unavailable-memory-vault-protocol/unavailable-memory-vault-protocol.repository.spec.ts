import { DomainError } from '@budget/domain';
import type { WebauthnChallengeStorePort } from '@vault-protocol/domain/ports/webauthn-challenge-store';
import { UnavailableMemoryVaultProtocolRepository } from '@vault-protocol/infrastructure/repositories/unavailable-memory-vault-protocol/unavailable-memory-vault-protocol.repository';

describe('UnavailableMemoryVaultProtocolRepository', () => {
  it('fails closed for read, write, and authentication storage operations', () => {
    const repository = new UnavailableMemoryVaultProtocolRepository();
    const snapshot = {
      vaultId: 'vault-id',
      keyId: 'key-id',
      deviceId: 'device-id',
      revision: 1,
      previousEnvelopeHash: '',
      envelopeHash: 'hash',
      header: '{}',
      ciphertext: 'ciphertext',
      signature: 'signature',
      signingPublicKey: 'public-key',
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    const credential = {
      userId: 'user-id',
      credentialId: 'credential-id',
      publicKey: new Uint8Array(),
      counter: 0,
      transports: [],
      supportsPrf: false,
    };
    const challenge: Parameters<WebauthnChallengeStorePort['create']>[0] = {
      userId: 'user-id',
      deviceId: 'device-id',
      type: 'authentication',
    };
    const securityRequest = {
      userId: 'user-id',
      workspaceId: 'workspace-id',
      vaultId: 'vault-id',
      keyId: 'key-id',
      deviceId: 'device-id',
      passkeyEnvelope: 'envelope',
    };
    const operations = [
      () => repository.create(credential),
      () => repository.create(challenge),
      () => repository.consume('challenge', challenge),
      () => repository.enroll('user-id', 'workspace-id', 'device-id'),
      () => repository.issue('user-id', 'workspace-id', 'device-id'),
      () => repository.findLatest('user-id', 'workspace-id', 'vault-id'),
      () => repository.saveIfCurrent('user-id', 'workspace-id', snapshot, 0),
      () => repository.get('user-id', 'workspace-id', 'device-id'),
      () => repository.list('user-id', 'workspace-id'),
      () => repository.revoke('user-id', 'workspace-id', 'device-id'),
      () => repository.revoke('user-id', 'credential-id'),
      () =>
        repository.rotate({
          userId: 'user-id',
          workspaceId: 'workspace-id',
          vaultId: 'vault-id',
          deviceId: 'device-id',
          currentKeyId: 'old-key',
          nextKeyId: 'new-key',
          envelopePurpose: 'device-wrap',
          envelope: 'envelope',
          protocolVersion: '2',
          cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
          idempotencyKey: 'request-id',
        }),
      () => repository.enablePasskeyUnlock(securityRequest),
      () => repository.enableHighSecurity(securityRequest),
      () => repository.disableHighSecurity(securityRequest),
      () => repository.findActiveByCredentialId('credential-id'),
      () => repository.listActiveByUserId('user-id'),
      () => repository.updateCounter('credential-id', 1),
    ];

    for (const operation of operations) {
      expect(operation).toThrow(DomainError);
    }
    for (const operation of operations) {
      expect(operation).toThrow('Vault protocol persistence is unavailable');
    }
  });
});
