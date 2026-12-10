import { describe, expect, it } from 'vitest';

import { updateSearchParams } from '#features/transactions/ui/hooks/useTransactionFilters/update-search-params';

describe('updateSearchParams', () => {
  it('sets defined values, removes empty values, and preserves unrelated params', () => {
    const current = new URLSearchParams('keep=yes&remove=old&replace=old');
    const result = updateSearchParams(current, {
      remove: undefined,
      replace: 'new',
      empty: '',
      add: 'value',
    });

    expect(result.toString()).toBe('keep=yes&replace=new&add=value');
    expect(current.toString()).toBe('keep=yes&remove=old&replace=old');
  });
});
