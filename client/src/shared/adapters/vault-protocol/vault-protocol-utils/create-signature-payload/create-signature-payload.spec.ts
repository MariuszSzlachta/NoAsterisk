import { describe, expect, it } from 'vitest';

import { createSignaturePayload } from '#shared/adapters/vault-protocol/vault-protocol-utils/create-signature-payload';

describe('createSignaturePayload', () => {
  it('binds canonical header and ciphertext to the protocol domain', () => {
    const payload = new TextDecoder().decode(
      createSignaturePayload({ vaultId: 'v', accountId: 'a' }, 'cipher'),
    );
    expect(payload).toContain('budgetflow/snapshot-signature/v2');
    expect(payload).toContain('cipher');
  });
});
