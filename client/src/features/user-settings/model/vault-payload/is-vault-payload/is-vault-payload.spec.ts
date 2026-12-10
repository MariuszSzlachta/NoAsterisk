import { describe, expect, it } from 'vitest';

import {
  createVaultPayload,
  isVaultPayload,
  type VaultPayload,
} from '#features/user-settings/model/vault-payload';

const buildEmptyPayload = (): VaultPayload =>
  createVaultPayload({
    transactions: [],
    rules: [],
    categories: [],
    budgets: [],
    periodHistory: [],
    importHistory: [],
  });

describe('isVaultPayload', () => {
  it('accepts a complete empty snapshot', () => {
    expect(isVaultPayload(buildEmptyPayload())).toBe(true);
  });

  it.each([
    ['missing collection', { importHistory: undefined }],
    ['unknown envelope field', { unexpected: true }],
    ['invalid creation date', { createdAt: 'not-a-date' }],
  ])('rejects a payload with %s', (_caseName, overrides) => {
    expect(isVaultPayload({ ...buildEmptyPayload(), ...overrides })).toBe(
      false,
    );
  });

  it('rejects a collection containing a non-object record', () => {
    const payload: object = {
      ...buildEmptyPayload(),
      transactions: [null],
    };

    expect(isVaultPayload(payload)).toBe(false);
  });
});
