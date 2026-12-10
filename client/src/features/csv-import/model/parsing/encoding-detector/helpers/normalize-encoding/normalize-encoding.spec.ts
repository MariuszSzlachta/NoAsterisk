import { describe, expect, it } from 'vitest';

import { normalizeEncoding } from '#features/csv-import/model/parsing/encoding-detector/helpers/normalize-encoding';

describe('normalizeEncoding', () => {
  it('normalizes common UTF and Windows aliases', () => {
    expect(normalizeEncoding('UTF_8')).toBe('utf-8');
    expect(normalizeEncoding('windows 1250')).toBe('windows-1250');
  });

  it('normalizes ISO-8859-2 and preserves an unknown lowercase label', () => {
    expect(normalizeEncoding('ISO_8859-2')).toBe('iso-8859-2');
    expect(normalizeEncoding('Custom Encoding')).toBe('custom encoding');
  });
});
