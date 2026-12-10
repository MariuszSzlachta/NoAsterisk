import { describe, expect, it } from 'vitest';

import { formatFileSize } from '#features/csv-import/ui/FileInfoSection/format-file-size';

describe('formatFileSize', () => {
  it('formats byte values below one kilobyte', () => {
    expect(formatFileSize(512)).toBe('512 B');
  });

  it('rounds kilobytes to the nearest whole value', () => {
    expect(formatFileSize(1536)).toBe('2 KB');
  });

  it('formats megabytes with one decimal place', () => {
    expect(formatFileSize(1_572_864)).toBe('1.5 MB');
  });
});
