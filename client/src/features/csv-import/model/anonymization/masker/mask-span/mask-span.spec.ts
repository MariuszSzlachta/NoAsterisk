import { describe, expect, it } from 'vitest';

import { maskSpan } from '#features/csv-import/model/anonymization/masker/mask-span';
import type { DetectionSpan } from '#features/csv-import/model/anonymization/types/detection-span';

describe('maskSpan', () => {
  it('selects a masking strategy from the detected data type', () => {
    const span: DetectionSpan = {
      start: 0,
      end: 'demo@example.invalid'.length,
      type: 'email',
      confidence: 1,
      original: 'demo@example.invalid',
      detectorId: 'test-fixture',
    };

    expect(maskSpan(span)).toBe('d•••@example.invalid');
  });
});
