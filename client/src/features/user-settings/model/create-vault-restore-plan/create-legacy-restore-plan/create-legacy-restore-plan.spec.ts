import { describe, expect, it } from 'vitest';

import { createLegacyRestorePlan } from '#features/user-settings/model/create-vault-restore-plan/create-legacy-restore-plan';
import { parseVaultPayload } from '#features/user-settings/model/parse-vault-payload';

describe('createLegacyRestorePlan', () => {
  it('returns a legacy plan for valid legacy transaction and rule records', () => {
    const payload = parseVaultPayload(
      JSON.stringify({
        transactions: [{ id: 'transaction-1', amount: 10 }],
        rules: [{ id: 'rule-1', keyword: 'market' }],
      }),
    );

    expect(createLegacyRestorePlan(payload)).toEqual({
      payload: {
        schemaVersion: 0,
        transactions: [{ id: 'transaction-1', amount: 10 }],
        rules: [{ id: 'rule-1', keyword: 'market' }],
      },
    });
  });
});
