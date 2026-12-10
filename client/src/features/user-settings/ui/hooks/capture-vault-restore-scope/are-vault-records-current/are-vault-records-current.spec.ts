import { describe, expect, it } from 'vitest';

import type { VaultRecords } from '#features/user-settings/model/vault-payload';
import { areVaultRecordsCurrent } from '#features/user-settings/ui/hooks/capture-vault-restore-scope/are-vault-records-current';

const emptyRecords: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};

describe('areVaultRecordsCurrent', () => {
  it('accepts a snapshot backed by the same collection references', () => {
    expect(areVaultRecordsCurrent(emptyRecords, emptyRecords)).toBe(true);
  });

  it('rejects a snapshot after any collection reference changes', () => {
    expect(
      areVaultRecordsCurrent({ ...emptyRecords, rules: [] }, emptyRecords),
    ).toBe(false);
  });
});
