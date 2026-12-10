import { describe, expect, it } from 'vitest';

import { toIsoDateString } from '#features/csv-import/model/parsing/date-parser/formats/to-iso-date-string';

describe('toIsoDateString', () => {
  it('pads single-digit month and day values', () => {
    expect(toIsoDateString(2026, 3, 5)).toBe('2026-03-05');
  });
});
