import { describe, expect, it } from 'vitest';

import { createAddressPattern } from '#features/csv-import/model/anonymization/detectors/address-detector/create-address';
import { toAddressSpan } from '#features/csv-import/model/anonymization/detectors/address-detector/to-span';

describe('toAddressSpan', () => {
  it('creates a detection span from a regex match', () => {
    const match = createAddressPattern().exec('012345678 ul. Testowa 5');
    if (match === null) {
      throw new Error(
        'Expected the address pattern to match the supplied input',
      );
    }

    const result = toAddressSpan(match, 0.88);

    expect(result).toEqual({
      start: 10,
      end: 23,
      type: 'address',
      confidence: 0.88,
      original: 'ul. Testowa 5',
      detectorId: 'address',
    });
  });
});
