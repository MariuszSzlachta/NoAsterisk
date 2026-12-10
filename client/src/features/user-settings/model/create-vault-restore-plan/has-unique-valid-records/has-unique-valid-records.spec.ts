import { describe, expect, it } from 'vitest';

import { hasUniqueValidRecords } from '#features/user-settings/model/create-vault-restore-plan/has-unique-valid-records';

interface RecordWithId {
  readonly id: string;
}

const hasId = (value: object): value is RecordWithId =>
  'id' in value && typeof value.id === 'string';

describe('hasUniqueValidRecords', () => {
  it('accepts distinct non-empty identifiers', () => {
    expect(
      hasUniqueValidRecords(
        [{ id: 'one' }, { id: 'two' }],
        hasId,
        (record) => record.id,
      ),
    ).toBe(true);
  });

  it('rejects duplicate, empty, or invalid identifiers', () => {
    expect(
      hasUniqueValidRecords(
        [{ id: 'same' }, { id: 'same' }],
        hasId,
        (record) => record.id,
      ),
    ).toBe(false);
    expect(
      hasUniqueValidRecords([{ id: '' }], hasId, (record) => record.id),
    ).toBe(false);
    expect(hasUniqueValidRecords([{}], hasId, (record) => record.id)).toBe(
      false,
    );
  });
});
