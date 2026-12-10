import { describe, expect, it } from 'vitest';

import { detectEncoding } from '#features/csv-import/model/parsing/encoding-detector/detect-encoding';

describe('detectEncoding', () => {
  it('recognizes a UTF-8 byte-order mark', () => {
    expect(detectEncoding(new Uint8Array([0xef, 0xbb, 0xbf]).buffer)).toBe(
      'utf-8',
    );
  });

  it('recognizes a UTF-16 little-endian byte-order mark', () => {
    expect(detectEncoding(new Uint8Array([0xff, 0xfe]).buffer)).toBe(
      'utf-16le',
    );
  });
});
