import { describe, expect, it } from 'vitest';

import { processRows } from '#features/csv-import/model/anonymization/pipeline/process-rows';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';

describe('processRows', () => {
  it('preserves row order and marks an unflagged synthetic title as safe', () => {
    const emptyDictionaries: DictionarySet = {
      firstNames: new Set(),
      surnames: new Set(),
      merchants: new Set(),
      cities: new Set(),
      phrases: new Set(),
    };

    expect(processRows(['memo', 'note'], emptyDictionaries)).toEqual([
      {
        rowIndex: 0,
        originalTitle: 'memo',
        anonymizedTitle: 'memo',
        spans: [],
        status: 'safe',
        accepted: true,
      },
      {
        rowIndex: 1,
        originalTitle: 'note',
        anonymizedTitle: 'note',
        spans: [],
        status: 'safe',
        accepted: true,
      },
    ]);
  });
});
