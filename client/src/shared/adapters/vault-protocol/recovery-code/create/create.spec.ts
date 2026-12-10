import { describe, expect, it } from 'vitest';

import { createRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/create';
import { encodeRecoveryCode } from '#shared/adapters/vault-protocol/recovery-code/encode';

describe('createRecoveryCode', () => {
  it('encodes the generated VMK and returns that key material', async () => {
    const result = await createRecoveryCode();

    expect(result.vmk).toHaveLength(32);
    await expect(encodeRecoveryCode(result.vmk)).resolves.toBe(result.code);
  });
});
