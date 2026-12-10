import { describe, expect, it } from 'vitest';

import { normalizeCrlf } from '#features/csv-import/model/parsing/shared/text-normalizers/normalize-crlf';

describe('normalizeCrlf', () => {
  it('converts Windows line endings to newline characters', () => {
    expect(normalizeCrlf('first\r\nsecond\r\n')).toBe('first\nsecond\n');
  });

  it('preserves existing newline characters', () => {
    expect(normalizeCrlf('first\nsecond')).toBe('first\nsecond');
  });

  it('leaves standalone carriage returns unchanged', () => {
    expect(normalizeCrlf('first\rsecond')).toBe('first\rsecond');
  });
});
