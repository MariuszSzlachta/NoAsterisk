import { describe, expect, it } from 'vitest';

import { MERGEABLE_FIELDS } from '#features/csv-import/model/column-mapping/mergeable-fields';

const mergeableFields: ReadonlyArray<
  Parameters<typeof MERGEABLE_FIELDS.has>[0]
> = ['title', 'source', 'recipient', 'counterpart'];

const nonMergeableFields: ReadonlyArray<
  Parameters<typeof MERGEABLE_FIELDS.has>[0]
> = ['date', 'amount', 'currency', 'balance', 'debit', 'credit'];

describe('MERGEABLE_FIELDS', () => {
  it('contains exactly 4 fields', () => {
    expect(MERGEABLE_FIELDS.size).toBe(4);
  });

  it.each(mergeableFields)('contains "%s"', (field) => {
    expect(MERGEABLE_FIELDS.has(field)).toBe(true);
  });

  it.each(nonMergeableFields)('does not contain "%s"', (field) => {
    expect(MERGEABLE_FIELDS.has(field)).toBe(false);
  });
});
