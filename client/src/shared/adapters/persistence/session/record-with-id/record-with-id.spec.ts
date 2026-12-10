import { describe, expect, it } from 'vitest';

import { getPersistenceRecordId } from '#shared/adapters/persistence/session/record-with-id';

describe('getPersistenceRecordId', () => {
  it('returns a non-empty record identifier', () => {
    expect(getPersistenceRecordId({ id: 'record-1' })).toBe('record-1');
  });

  it('rejects records without an identifier', () => {
    expect(() => getPersistenceRecordId({ id: '' })).toThrow(
      'Encrypted collection record is missing an id',
    );
  });
});
