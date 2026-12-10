import { describe, expect, it } from 'vitest';

import { getLegacyRecordId } from '#shared/adapters/persistence/migrations/get-legacy-record-id';

describe('getLegacyRecordId', () => {
  it('returns a non-empty legacy identifier', () => {
    expect(getLegacyRecordId({ id: 'legacy-record-1' })).toBe(
      'legacy-record-1',
    );
  });

  it('rejects records without an identifier', () => {
    expect(() => getLegacyRecordId({})).toThrow(
      'Legacy record is missing an id',
    );
  });
});
