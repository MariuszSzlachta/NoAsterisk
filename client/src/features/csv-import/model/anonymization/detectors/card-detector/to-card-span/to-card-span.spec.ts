import { describe, expect, it } from 'vitest';

import { FULL_CARD } from '#features/csv-import/model/anonymization/detectors/card-detector/full-card';
import { toCardSpan } from '#features/csv-import/model/anonymization/detectors/card-detector/to-card-span';

describe('toCardSpan', () => {
  it('maps a detected card match to its source range and metadata', () => {
    const match = FULL_CARD().exec('0000 0000 0000 0000');

    if (!match) {
      throw new Error('Expected the synthetic full-card value to match');
    }

    const span = toCardSpan(match, 0.9, {
      checksumValid: true,
      format: 'full',
    });

    expect(span).toEqual({
      start: 0,
      end: '0000 0000 0000 0000'.length,
      type: 'card',
      confidence: 0.9,
      original: '0000 0000 0000 0000',
      detectorId: 'card',
      metadata: { checksumValid: true, format: 'full' },
    });
  });
});
