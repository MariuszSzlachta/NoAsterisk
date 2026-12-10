import { describe, expect, it } from 'vitest';

import { derivePurposeKey } from '#shared/adapters/vault-protocol/vault-protocol-utils/derive-purpose-key';

describe('derivePurposeKey', () => {
  it('derives a non-extractable AES-GCM key for the requested purpose', async () => {
    const key = await derivePurposeKey(
      new Uint8Array(32),
      'vault-salt',
      'records',
    );
    expect(key.extractable).toBe(false);
    expect(key.algorithm.name).toBe('AES-GCM');
  });
});
