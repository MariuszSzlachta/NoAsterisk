import { describe, expect, it } from '@jest/globals';

import { detectProfileSchema } from '@import-profiles/presentation/import-profile.dto/detect-profile-schema';

describe('detectProfileSchema', () => {
  it('accepts a non-empty header list', () => {
    expect(detectProfileSchema.parse({ headers: ['Date', 'Amount'] })).toEqual({
      headers: ['Date', 'Amount'],
    });
  });

  it('rejects empty headers and unknown fields', () => {
    expect(detectProfileSchema.safeParse({ headers: [] }).success).toBe(false);
    expect(
      detectProfileSchema.safeParse({ headers: ['Date'], extra: true }).success,
    ).toBe(false);
  });
});
