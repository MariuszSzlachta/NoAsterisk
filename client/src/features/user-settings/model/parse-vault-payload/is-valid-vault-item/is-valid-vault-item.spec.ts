import { describe, expect, it } from 'vitest';

import { isValidVaultItem } from '#features/user-settings/model/parse-vault-payload/is-valid-vault-item';

describe('isValidVaultItem', () => {
  it('accepts JSON objects with a string id', () => {
    expect(isValidVaultItem({ id: 'record-1' })).toBe(true);
  });

  it('rejects values without a string id', () => {
    expect(isValidVaultItem({})).toBe(false);
    expect(isValidVaultItem({ id: 1 })).toBe(false);
    expect(isValidVaultItem(null)).toBe(false);
  });
});
