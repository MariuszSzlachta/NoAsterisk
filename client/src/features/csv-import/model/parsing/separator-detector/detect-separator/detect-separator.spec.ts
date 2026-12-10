import { describe, expect, it } from 'vitest';

import { detectSeparator } from '#features/csv-import/model/parsing/separator-detector/detect-separator';

describe('detectSeparator', () => {
  it('chooses the separator that consistently divides sample rows', () => {
    expect(detectSeparator('date;memo;amount\n2026-01-01;demo;12.50')).toBe(
      ';',
    );
  });

  it('uses the default separator when there are no useful rows', () => {
    expect(detectSeparator('  \n\t  ')).toBe(';');
  });
});
