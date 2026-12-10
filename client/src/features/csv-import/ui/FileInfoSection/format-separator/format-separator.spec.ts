import { describe, expect, it } from 'vitest';

import { formatSeparator } from '#features/csv-import/ui/FileInfoSection/format-separator';

describe('formatSeparator', () => {
  it.each([
    [';', 'Średnik ( ; )'],
    [',', 'Przecinek ( , )'],
    ['\t', 'Tab'],
    ['|', 'Pipe ( | )'],
  ])('formats separator %j for display', (separator, expected) => {
    expect(formatSeparator(separator)).toBe(expected);
  });

  it('returns an unrecognized separator unchanged', () => {
    expect(formatSeparator(':')).toBe(':');
  });
});
