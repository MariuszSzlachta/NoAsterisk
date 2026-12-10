import { describe, expect, it } from 'vitest';

import { detectDateFormat } from '#features/csv-import/model/parsing/date-parser/detect-date-format';

describe('detectDateFormat', () => {
  it('detects a format shared by every non-empty sample', () => {
    expect(detectDateFormat([' 2026-03-15 ', '2025-12-01'])).toBe('YYYY-MM-DD');
  });

  it('returns null when the samples are empty or use mixed formats', () => {
    expect(detectDateFormat(['', '  '])).toBeNull();
    expect(detectDateFormat(['2026-03-15', '16.03.2026'])).toBeNull();
  });
});
