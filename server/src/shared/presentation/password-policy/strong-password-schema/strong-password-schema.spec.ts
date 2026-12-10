import { describe, expect, it } from '@jest/globals';

import { strongPasswordSchema } from '@shared/presentation/password-policy';

describe('strongPasswordSchema', () => {
  it('accepts a password with each required character class', () => {
    expect(strongPasswordSchema.parse('StrongPass1!')).toBe('StrongPass1!');
  });

  it('rejects short passwords and missing character classes', () => {
    expect(strongPasswordSchema.safeParse('Ab1!').success).toBe(false);
    expect(strongPasswordSchema.safeParse('lowercase1!').success).toBe(false);
    expect(strongPasswordSchema.safeParse('Lowercase!').success).toBe(false);
    expect(strongPasswordSchema.safeParse('Lowercase1').success).toBe(false);
  });

  it('rejects passwords over the configured maximum length', () => {
    expect(
      strongPasswordSchema.safeParse(`A${'a'.repeat(126)}1!`).success,
    ).toBe(false);
  });
});
