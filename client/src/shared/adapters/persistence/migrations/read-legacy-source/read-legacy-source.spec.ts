import { afterEach, describe, expect, it } from 'vitest';

import type { LegacySource } from '#shared/adapters/persistence/migrations/legacy-types';
import { isCategoryInfo } from '#shared/adapters/persistence/migrations/legacy-validators/is-category-info';
import { readLegacySource } from '#shared/adapters/persistence/migrations/read-legacy-source';

const SOURCE: LegacySource = {
  key: 'budget-flow-legacy-test',
  collection: 'categories',
  stateField: 'categories',
  validator: isCategoryInfo,
};

describe('readLegacySource', () => {
  afterEach(() => {
    localStorage.removeItem(SOURCE.key);
  });

  it('returns absent when no saved source exists', () => {
    expect(readLegacySource(SOURCE)).toBe('absent');
  });

  it('validates and returns legacy records from the expected state field', () => {
    const category = { id: 'category-1', label: 'Zakupy', color: 'green' };
    localStorage.setItem(
      SOURCE.key,
      JSON.stringify({ state: { categories: [category] } }),
    );

    expect(readLegacySource(SOURCE)).toEqual({
      source: SOURCE,
      records: [category],
    });
  });

  it('returns invalid for malformed or unvalidated legacy data', () => {
    localStorage.setItem(SOURCE.key, '{');
    expect(readLegacySource(SOURCE)).toBe('invalid');

    localStorage.setItem(
      SOURCE.key,
      JSON.stringify({ state: { categories: [{ id: 'category-1' }] } }),
    );
    expect(readLegacySource(SOURCE)).toBe('invalid');
  });
});
