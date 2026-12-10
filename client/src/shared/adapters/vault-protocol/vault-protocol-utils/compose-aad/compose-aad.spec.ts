import { describe, expect, it } from 'vitest';

import { composeAad } from '#shared/adapters/vault-protocol/vault-protocol-utils/compose-aad';

describe('composeAad', () => {
  it('encodes only the canonical protocol header fields', () => {
    const aad = composeAad({
      accountId: 'a',
      workspaceId: 'w',
      vaultId: 'v',
      keyId: 'k',
      collection: 'records',
      recordId: 'r',
      nonce: 'n',
      ignored: 'x',
    });
    expect(new TextDecoder().decode(aad)).toContain('"collection":"records"');
    expect(new TextDecoder().decode(aad)).not.toContain('ignored');
  });
});
