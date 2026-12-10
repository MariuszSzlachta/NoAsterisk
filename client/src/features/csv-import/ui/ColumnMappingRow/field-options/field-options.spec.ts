import { describe, expect, it } from 'vitest';

import { FIELD_OPTIONS } from '#features/csv-import/ui/ColumnMappingRow/field-options/field-options';

describe('FIELD_OPTIONS', () => {
  it('maps every supported field to its translation key', () => {
    expect(FIELD_OPTIONS((key) => key)).toEqual([
      { value: '', label: 'import.mapping.skip' },
      { value: 'date', label: 'import.mapping.fields.date' },
      { value: 'title', label: 'import.mapping.fields.title' },
      { value: 'amount', label: 'import.mapping.fields.amount' },
      { value: 'currency', label: 'import.mapping.fields.currency' },
      { value: 'balance', label: 'import.mapping.fields.balance' },
      { value: 'debit', label: 'import.mapping.fields.debit' },
      { value: 'credit', label: 'import.mapping.fields.credit' },
    ]);
  });
});
