import { describe, expect, it } from 'vitest';

import { isImportProfileRecord } from '#shared/adapters/persistence/migrations/legacy-validators/is-import-profile-record';

describe('isImportProfileRecord', () => {
  it('requires string mappings and a creation timestamp', () => {
    expect(
      isImportProfileRecord({
        id: 'profile-1',
        name: 'Bank CSV',
        columnMapping: { date: 'Date', amount: 'Amount' },
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    ).toBe(true);
    expect(
      isImportProfileRecord({
        id: 'profile-1',
        name: 'Bank CSV',
        columnMapping: { date: 5 },
        createdAt: '2026-01-01T00:00:00.000Z',
      }),
    ).toBe(false);
  });
});
