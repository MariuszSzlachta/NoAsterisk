import { describe, expect, it } from 'vitest';

import { vaultProtocolConstants } from '#shared/adapters/vault-protocol/vault-protocol-constants';

describe('vaultProtocolConstants', () => {
  it('keeps the protocol suite and AES-GCM envelope sizes consistent', () => {
    expect(vaultProtocolConstants.protocolVersion).toBe(2);
    expect(vaultProtocolConstants.cryptoSuite).toBe('HKDF-SHA256/AES-256-GCM');
    expect(vaultProtocolConstants.aesKeyLength).toBe(256);
    expect(vaultProtocolConstants.vmkLength).toBe(32);
    expect(vaultProtocolConstants.nonceLength).toBe(12);
    expect(vaultProtocolConstants.maxCiphertextBytes).toBe(
      vaultProtocolConstants.maxPlaintextBytes + 16,
    );
    expect(vaultProtocolConstants.maxSnapshotBytes).toBeGreaterThan(
      vaultProtocolConstants.maxCiphertextBytes,
    );
    expect(Object.isFrozen(vaultProtocolConstants)).toBe(true);
  });
});
