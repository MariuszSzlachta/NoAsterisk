import { describe, expect, it } from 'vitest';

import { parseLegacyPayload } from '#features/user-settings/model/parse-vault-payload/parse-legacy-payload';

describe('parseLegacyPayload', () => {
  it('builds a legacy payload and preserves the invalid-record flag', () => {
    expect(
      parseLegacyPayload({
        transactions: [{ id: 'transaction-1' }],
        rules: [{ id: 7 }],
      }),
    ).toMatchObject({
      schemaVersion: 0,
      transactions: [{ id: 'transaction-1' }],
      rules: [],
      hasInvalidRecords: true,
    });
  });
});
