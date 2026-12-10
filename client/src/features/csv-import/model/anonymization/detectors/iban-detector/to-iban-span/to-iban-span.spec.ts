import { describe, expect, it } from 'vitest';

import { toIbanSpan } from '#features/csv-import/model/anonymization/detectors/iban-detector/to-iban-span';

describe('toIbanSpan', () => {
  it('maps a match and detector metadata to a detection span', () => {
    const match = 'prefix token suffix'.match('token');

    if (match === null) {
      throw new Error('Expected token match');
    }

    const span = toIbanSpan(match, 0.9, {
      checksumValid: true,
      format: 'full',
    });

    expect(span).toEqual({
      start: 7,
      end: 12,
      type: 'iban',
      confidence: 0.9,
      original: 'token',
      detectorId: 'iban',
      metadata: { checksumValid: true, format: 'full' },
    });
  });
});
