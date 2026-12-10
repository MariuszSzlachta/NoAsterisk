import { describe, expect, it } from 'vitest';

import { decodeBufferWithWarning } from '#features/csv-import/model/parsing/encoding-detector/decode-buffer-with-warning';

describe('decodeBufferWithWarning', () => {
  it('returns no warning when all bytes decode cleanly', () => {
    const bytes = new TextEncoder().encode('synthetic text');

    expect(decodeBufferWithWarning(bytes.buffer, 'utf-8')).toEqual({
      text: 'synthetic text',
      warning: undefined,
    });
  });

  it('reports the number of replacement characters for malformed bytes', () => {
    const bytes = new Uint8Array([255]);

    expect(decodeBufferWithWarning(bytes.buffer, 'utf-8')).toEqual({
      text: '�',
      warning: {
        replacementCharCount: 1,
        message:
          'Detected 1 unreadable character(s). The file encoding may be incorrect (detected: utf-8).',
      },
    });
  });
});
