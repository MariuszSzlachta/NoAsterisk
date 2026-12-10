import { inMemoryVaultProtocolStateConstants } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/in-memory-vault-protocol-state-constants';

describe('inMemoryVaultProtocolStateConstants', () => {
  it('defines the shared in-memory protocol and expiry values', () => {
    expect(inMemoryVaultProtocolStateConstants).toEqual({
      ttlMs: 60_000,
      protocolVersion: 2,
      cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    });
  });
});
