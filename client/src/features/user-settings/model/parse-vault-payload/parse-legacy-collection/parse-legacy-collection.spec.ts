import { describe, expect, it } from 'vitest';

import { parseLegacyCollection } from '#features/user-settings/model/parse-vault-payload/parse-legacy-collection';

describe('parseLegacyCollection', () => {
  it('keeps valid records and reports invalid entries', () => {
    expect(
      parseLegacyCollection(
        { transactions: [{ id: 'valid-record' }, { id: 2 }] },
        'transactions',
      ),
    ).toEqual({
      records: [{ id: 'valid-record' }],
      hasInvalidRecords: true,
    });
  });

  it('returns an empty collection when the legacy section is absent', () => {
    expect(parseLegacyCollection({}, 'rules')).toEqual({
      records: [],
      hasInvalidRecords: false,
    });
  });
});
