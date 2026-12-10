import { describe, expect, it } from 'vitest';

import { sortVaultRecords } from '#features/user-settings/model/vault-payload/sort-vault-records';

describe('sortVaultRecords', () => {
  it('sorts records by id without mutating the source array', () => {
    const records: ReadonlyArray<{ readonly id: string }> = [
      { id: 'record-2' },
      { id: 'record-1' },
    ];

    expect(sortVaultRecords(records)).toEqual([
      { id: 'record-1' },
      { id: 'record-2' },
    ]);
    expect(records[0]?.id).toBe('record-2');
  });

  it('sorts batch records by batch id', () => {
    expect(
      sortVaultRecords([{ batchId: 'batch-2' }, { batchId: 'batch-1' }]),
    ).toEqual([{ batchId: 'batch-1' }, { batchId: 'batch-2' }]);
  });
});
