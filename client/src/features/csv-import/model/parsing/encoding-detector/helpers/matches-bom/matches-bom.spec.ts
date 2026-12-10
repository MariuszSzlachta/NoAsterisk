import { describe, expect, it } from 'vitest';

import { matchesBom } from '#features/csv-import/model/parsing/encoding-detector/helpers/matches-bom';

describe('matchesBom', () => {
  it('matches UTF-8 BOM', () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0xbf, 0x48, 0x65]);
    expect(matchesBom(bytes, [0xef, 0xbb, 0xbf])).toBe(true);
  });

  it('matches UTF-16LE BOM', () => {
    const bytes = new Uint8Array([0xff, 0xfe, 0x48, 0x00]);
    expect(matchesBom(bytes, [0xff, 0xfe])).toBe(true);
  });

  it('returns false when no BOM present', () => {
    const bytes = new Uint8Array([0x48, 0x65, 0x6c, 0x6c, 0x6f]);
    expect(matchesBom(bytes, [0xef, 0xbb, 0xbf])).toBe(false);
  });

  it('returns false for partial BOM match', () => {
    const bytes = new Uint8Array([0xef, 0xbb, 0x00]);
    expect(matchesBom(bytes, [0xef, 0xbb, 0xbf])).toBe(false);
  });

  it('returns true for empty BOM (vacuous truth)', () => {
    const bytes = new Uint8Array([0x48, 0x65]);
    expect(matchesBom(bytes, [])).toBe(true);
  });
});
