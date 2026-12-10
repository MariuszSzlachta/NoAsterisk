import { describe, expect, it } from 'vitest';

import { decodeBuffer } from '#features/csv-import/model/parsing/encoding-detector/decode-buffer';

describe('decodeBuffer', () => {
  it('decodes UTF-8 bytes with the requested encoding', () => {
    const bytes = new TextEncoder().encode('synthetic text');

    expect(decodeBuffer(bytes.buffer, 'utf-8')).toBe('synthetic text');
  });
});
