import { describe, expect, it } from 'vitest';

import { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';

describe('parseVaultPayload', () => {
  it('recognizes a legacy payload and marks invalid legacy records', () => {
    expect(
      parseVaultPayload(
        JSON.stringify({ transactions: [{ id: 'record-1' }, { id: 3 }] }),
      ),
    ).toMatchObject({
      schemaVersion: 0,
      transactions: [{ id: 'record-1' }],
      hasInvalidRecords: true,
    });
  });
});
