import { describe, expect, it } from 'vitest';

import { applyMasking } from '#features/csv-import/model/anonymization/masker/apply-masking';
import type { DetectionSpan } from '#features/csv-import/model/anonymization/types/detection-span';

describe('applyMasking', () => {
  it('preserves input when there are no detected spans', () => {
    expect(applyMasking('synthetic input', [])).toBe('synthetic input');
  });

  it('replaces detected text while preserving the surrounding text', () => {
    const text = 'paid to demo@example.invalid today';
    const spanStart = text.indexOf('demo@example.invalid');
    const spans: readonly DetectionSpan[] = [
      {
        start: spanStart,
        end: spanStart + 'demo@example.invalid'.length,
        type: 'email',
        confidence: 1,
        original: 'demo@example.invalid',
        detectorId: 'test-fixture',
      },
    ];

    expect(applyMasking(text, spans)).toBe(
      'paid to d•••@example.invalid today',
    );
  });
});
