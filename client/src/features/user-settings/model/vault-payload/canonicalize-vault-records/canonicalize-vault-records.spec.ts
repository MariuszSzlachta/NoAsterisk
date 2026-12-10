import { describe, expect, it } from 'vitest';

import { canonicalizeVaultRecords } from '#features/user-settings/model/vault-payload/canonicalize-vault-records';

describe('canonicalizeVaultRecords', () => {
  it('sorts records before producing stable JSON', () => {
    expect(
      canonicalizeVaultRecords({
        transactions: [],
        rules: [],
        categories: [
          { id: 'category-2', label: 'Second', color: 'blue' },
          { id: 'category-1', label: 'First', color: 'green' },
        ],
        budgets: [],
        periodHistory: [],
        importHistory: [],
      }),
    ).toBe(
      '{"budgets":[],"categories":[{"color":"green","id":"category-1","label":"First"},{"color":"blue","id":"category-2","label":"Second"}],"importHistory":[],"periodHistory":[],"rules":[],"transactions":[]}',
    );
  });
});
