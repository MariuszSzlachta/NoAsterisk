import { describe, expect, it } from 'vitest';

import { assertContext } from '#shared/adapters/vault-protocol/vault-protocol-utils/assert-context';

describe('assertContext', () => {
  it('accepts matching vault identifiers', () => {
    expect(() => {
      assertContext(
        { accountId: 'a', workspaceId: 'w', vaultId: 'v', keyId: 'k' },
        { accountId: 'a', workspaceId: 'w', vaultId: 'v', keyId: 'k' },
      );
    }).not.toThrow();
  });
});
