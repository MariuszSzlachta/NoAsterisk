import { describe, expect, it } from 'vitest';

import { isUniqueValidArray } from '#features/user-settings/model/vault-payload/is-vault-payload/is-unique-valid-array';

interface IdentifiedRecord {
  readonly id: string;
}

const hasIdentifier = (value: object): value is IdentifiedRecord =>
  'id' in value && typeof value.id === 'string';

describe('isUniqueValidArray', () => {
  it('accepts valid records with unique non-empty keys', () => {
    expect(
      isUniqueValidArray(
        [{ id: 'record-1' }, { id: 'record-2' }],
        hasIdentifier,
        (record) => record.id,
      ),
    ).toBe(true);
  });

  it('rejects duplicate keys', () => {
    expect(
      isUniqueValidArray(
        [{ id: 'record-1' }, { id: 'record-1' }],
        hasIdentifier,
        (record) => record.id,
      ),
    ).toBe(false);
  });

  it('rejects empty keys and records with an invalid shape', () => {
    expect(
      isUniqueValidArray([{ id: '' }], hasIdentifier, (record) => record.id),
    ).toBe(false);
    expect(isUniqueValidArray([{}], hasIdentifier, (record) => record.id)).toBe(
      false,
    );
  });
});
