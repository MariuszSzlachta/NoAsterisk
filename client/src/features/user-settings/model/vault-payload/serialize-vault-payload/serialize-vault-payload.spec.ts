import { describe, expect, it } from 'vitest';

import { createVaultPayload } from '#features/user-settings/model/vault-payload/create-vault-payload';
import { serializeVaultPayload } from '#features/user-settings/model/vault-payload/serialize-vault-payload';

describe('serializeVaultPayload', () => {
  it('serializes every collection in stable schema order', () => {
    const payload = createVaultPayload(
      {
        transactions: [],
        rules: [],
        categories: [],
        budgets: [],
        periodHistory: [],
        importHistory: [],
      },
      '2026-02-01T00:00:00.000Z',
    );

    expect(serializeVaultPayload(payload)).toBe(
      '{"budgets":[],"categories":[],"createdAt":"2026-02-01T00:00:00.000Z","importHistory":[],"periodHistory":[],"rules":[],"schemaVersion":1,"transactions":[]}',
    );
  });
});
