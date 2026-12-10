import { describe, expect, it } from 'vitest';

import { toSubmitEntry } from '#features/csv-import/model/anonymization/pipeline/to-submit-entry';
import type { AnonymizationEntry } from '#features/csv-import/model/anonymization/types/anonymization-entry';

describe('toSubmitEntry', () => {
  it('sends only the anonymized row contract', () => {
    const entry: AnonymizationEntry = {
      rowIndex: 2,
      originalTitle: 'synthetic original value',
      anonymizedTitle: 'synthetic masked value',
      spans: [],
      status: 'anonymized',
      accepted: true,
    };

    expect(toSubmitEntry(entry)).toEqual({
      rowIndex: 2,
      anonymizedTitle: 'synthetic masked value',
      status: 'anonymized',
      accepted: true,
    });
  });
});
