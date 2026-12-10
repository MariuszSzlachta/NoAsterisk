import { describe, expect, it } from '@jest/globals';

import { UuidParam } from '@shared/presentation/common.dto';

describe('UuidParam', () => {
  it('accepts a valid UUID', () => {
    expect(UuidParam.parse('00000000-0000-4000-8000-000000000001')).toBe(
      '00000000-0000-4000-8000-000000000001',
    );
  });

  it('rejects malformed values', () => {
    expect(UuidParam.safeParse('not-a-uuid').success).toBe(false);
  });
});
