import { describe, expect, it } from 'vitest';

import type {
  VaultV2EnvelopeHeader,
  VaultV2Metadata,
} from '#shared/adapters/persistence/dexie/vault-v2-database/types';
import { matchesVaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context/matches-vault-context';
import type { VaultContext } from '#shared/adapters/persistence/session/create-vault-local-share-store/matches-vault-context/matches-vault-context/types';

const CONTEXT: VaultContext = {
  accountId: 'account-a',
  workspaceId: 'workspace-a',
  vaultId: 'vault-a',
  keyId: 'key-a',
  deviceId: 'device-a',
};

const createMetadata = async (): Promise<VaultV2Metadata> => {
  const header: VaultV2EnvelopeHeader = {
    accountId: 'account-a',
    workspaceId: 'workspace-a',
    vaultId: 'vault-a',
    keyId: 'key-a',
    collection: 'sentinel',
    recordId: 'key-check',
    formatVersion: 2,
    cryptoSuite: 'HKDF-SHA256/AES-256-GCM',
    nonce: 'fixture-nonce',
  };
  return {
    id: 'vault',
    protocolVersion: 2,
    accountId: 'account-a',
    workspaceId: 'workspace-a',
    vaultId: 'vault-a',
    keyId: 'key-a',
    deviceId: 'device-a',
    createdAt: 1,
    signingKeyPair: await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      false,
      ['sign', 'verify'],
    ),
    sentinel: { header, ciphertext: 'fixture-sentinel' },
  };
};

describe('matchesVaultContext', () => {
  it('accepts metadata for the active vault context', async () => {
    expect(matchesVaultContext(await createMetadata(), CONTEXT, false)).toBe(
      true,
    );
  });

  it('rejects metadata belonging to another device', async () => {
    expect(
      matchesVaultContext(
        await createMetadata(),
        { ...CONTEXT, deviceId: 'device-b' },
        false,
      ),
    ).toBe(false);
  });
});
