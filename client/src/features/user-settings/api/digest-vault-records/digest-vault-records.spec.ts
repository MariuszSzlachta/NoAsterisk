import { describe, expect, it } from 'vitest';

import { digestVaultRecords } from '#features/user-settings/api/digest-vault-records';

describe('digestVaultRecords', () => {
  it('produces the same digest when record order changes', async () => {
    const records = {
      transactions: [],
      rules: [],
      categories: [
        { id: 'category-1', label: 'First', color: 'green' },
        { id: 'category-2', label: 'Second', color: 'blue' },
      ],
      budgets: [],
      periodHistory: [],
      importHistory: [],
    };

    const firstDigest = await digestVaultRecords(records);
    const reorderedDigest = await digestVaultRecords({
      ...records,
      categories: [...records.categories].toReversed(),
    });
    const changedDigest = await digestVaultRecords({
      ...records,
      categories: records.categories.map((category, index) =>
        index === 0 ? { ...category, label: 'Updated' } : category,
      ),
    });

    expect(reorderedDigest).toBe(firstDigest);
    expect(changedDigest).not.toBe(firstDigest);
  });
});
