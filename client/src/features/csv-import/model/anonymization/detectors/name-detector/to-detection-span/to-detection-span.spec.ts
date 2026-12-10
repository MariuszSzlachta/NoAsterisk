import { describe, expect, it } from 'vitest';

import { toDetectionSpan } from '#features/csv-import/model/anonymization/detectors/name-detector/to-detection-span';
import type { DictionarySet } from '#features/csv-import/model/anonymization/types/dictionary-set';

const EMPTY_DICTIONARIES: DictionarySet = {
  firstNames: new Set(),
  surnames: new Set(),
  merchants: new Set(),
  cities: new Set(),
  phrases: new Set(),
};

describe('toDetectionSpan', () => {
  it('maps a candidate to a name span with dictionary metadata', () => {
    const span = toDetectionSpan(
      { original: 'sample', index: 2 },
      'xx sample yy',
      EMPTY_DICTIONARIES,
    );

    expect(span).toMatchObject({
      start: 2,
      end: 8,
      type: 'name',
      original: 'sample',
      detectorId: 'name',
      metadata: {
        anyFirstNameInDict: false,
        anySurnameInDict: false,
      },
    });
    expect(span.confidence).toBeGreaterThan(0);
  });
});
