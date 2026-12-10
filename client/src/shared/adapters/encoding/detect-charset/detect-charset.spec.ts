import { describe, expect, it } from 'vitest';

import { detectCharset } from '#shared/adapters/encoding/detect-charset';

describe('detectCharset', () => {
  it('does return the detected encoding and confidence', () => {
    const result = detectCharset('Budget account transaction');

    expect(result.encoding).toBeTypeOf('string');
    expect(result.confidence).toBeTypeOf('number');
  });
});
