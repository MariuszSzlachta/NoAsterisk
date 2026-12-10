import { describe, expect, it } from 'vitest';

import { isStrictImportHistory } from '#features/user-settings/model/vault-payload/is-vault-payload/is-strict-import-history';
import type { VaultImportHistoryRecord } from '#features/user-settings/model/vault-payload/types';

const validImportHistory: VaultImportHistoryRecord = {
  batchId: 'batch-1',
  fileName: 'statement.csv',
  completedAt: '2026-01-01T00:00:00.000Z',
  acceptedCount: 1,
  duplicateCount: 0,
  rejectedCount: 0,
};

describe('isStrictImportHistory', () => {
  it('accepts a complete import history record', () => {
    expect(isStrictImportHistory(validImportHistory)).toBe(true);
  });

  it('rejects negative record counts', () => {
    const invalidImportHistory: object = {
      ...validImportHistory,
      rejectedCount: -1,
    };

    expect(isStrictImportHistory(invalidImportHistory)).toBe(false);
  });

  it('rejects a blank file name', () => {
    const invalidImportHistory: object = {
      ...validImportHistory,
      fileName: '   ',
    };

    expect(isStrictImportHistory(invalidImportHistory)).toBe(false);
  });
});
