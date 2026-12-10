import { describe, expect, it } from '@jest/globals';

import { generateCodeSchema } from '@invite-codes/presentation/dto/generate-code.dto';

describe('generateCodeSchema', () => {
  it('accepts an empty request or an ISO expiry time', () => {
    expect(generateCodeSchema.parse({})).toEqual({});
    expect(
      generateCodeSchema.parse({ expiresAt: '2026-12-08T12:00:00.000Z' }),
    ).toEqual({ expiresAt: '2026-12-08T12:00:00.000Z' });
  });

  it('rejects invalid dates and unknown fields', () => {
    expect(
      generateCodeSchema.safeParse({ expiresAt: 'tomorrow' }).success,
    ).toBe(false);
    expect(generateCodeSchema.safeParse({ extra: true }).success).toBe(false);
  });
});
